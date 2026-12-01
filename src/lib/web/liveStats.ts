import api from '$/lib/Riot/api';
import { getLpDetails } from '$/lib/Riot/lp';
import { getRecentStreakForQueue, StreakData } from '$/lib/Riot/streak';
import { Region } from '$/lib/Riot/types';
import { conn } from '$/types/connection';
import { sql } from 'kysely';
import { LiveQueue } from './liveOptions';

export interface LiveRankEntry {
    queueType: 'RANKED_SOLO_5x5' | 'RANKED_FLEX_SR';
    queueKey: 'solo' | 'flex';
    tier: string;
    rank: string;
    leaguePoints: number;
    wins: number;
    losses: number;
    winrate: number;
    streak: StreakData | null;
}

export interface LiveMatchEntry {
    matchId: string;
    championName: string;
    win: boolean;
    kills: number;
    deaths: number;
    assists: number;
    queueId: number;
    gameDuration: number;
    gameEndTimestamp: number;
    lpGain: number | null;
}

export interface LiveStatsResponse {
    gameName: string;
    tagLine: string;
    region: Region;
    profileIconId: number;
    summonerLevel: number;
    ranks: LiveRankEntry[];
    recentGames: LiveMatchEntry[];
    recentSummary: {
        wins: number;
        losses: number;
        winrate: number;
        netLp: number | null;
    } | null;
    updatedAt: number;
}

export class LiveStatsError extends Error {
    public readonly statusCode: number;

    constructor(statusCode: number, message: string) {
        super(message);
        this.statusCode = statusCode;
    }
}

interface ResolvedAccount {
    puuid: string;
    gameName: string;
    tagLine: string;
    region: Region;
}

const CACHE_TTL_MS = 60_000;
const MAX_CACHE_ENTRIES = 500;

const statsCache = new Map<string, { data: LiveStatsResponse; expiresAt: number }>();
const inFlightRequests = new Map<string, Promise<LiveStatsResponse>>();

export const clearLiveStatsCache = (): void => {
    statsCache.clear();
    inFlightRequests.clear();
};

const setCache = (key: string, data: LiveStatsResponse): void => {
    if (statsCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = statsCache.keys().next().value;
        if (oldestKey) {
            statsCache.delete(oldestKey);
        }
    }
    statsCache.set(key, {
        data,
        expiresAt: Date.now() + CACHE_TTL_MS
    });
};

const lookupAccountInDb = async (
    gameName: string,
    tagLine: string,
    region?: Region | null
): Promise<ResolvedAccount | null> => {
    let query = conn
        .selectFrom('account')
        .select(['puuid', 'gameName', 'tagLine', 'region'])
        .where(sql<boolean>`LOWER(gameName) = LOWER(${gameName})`)
        .where(sql<boolean>`LOWER(tagLine) = LOWER(${tagLine})`);

    if (region) {
        query = query.where('region', '=', region);
    }

    const row = await query.executeTakeFirst();
    if (!row) return null;

    return {
        puuid: row.puuid,
        gameName: row.gameName,
        tagLine: row.tagLine,
        region: row.region as Region
    };
};

export const resolveLiveAccount = async (
    gameName: string,
    tagLine: string,
    region?: Region | null
): Promise<ResolvedAccount> => {
    const cleanName = gameName.trim();
    const cleanTag = tagLine.trim();

    if (!cleanName || !cleanTag || cleanName.length > 64 || cleanTag.length > 16) {
        throw new LiveStatsError(400, 'Invalid Riot ID (gameName#tagLine).');
    }

    const fromDb = await lookupAccountInDb(cleanName, cleanTag, region);
    if (fromDb) {
        return fromDb;
    }

    if (!region) {
        throw new LiveStatsError(
            404,
            `Account ${cleanName}#${cleanTag} is not linked in Minonka. Specify a region in the URL (e.g. /live/eun1/${encodeURIComponent(cleanName)}/${encodeURIComponent(cleanTag)}) or link it via /link.`
        );
    }

    const riotAccount = await api[region].account.name(cleanName, cleanTag);
    if (!riotAccount.status) {
        if (riotAccount.code === 404) {
            throw new LiveStatsError(
                404,
                `Riot account ${cleanName}#${cleanTag} was not found.`
            );
        }
        throw new LiveStatsError(
            502,
            `Riot API error (${riotAccount.code}) while resolving account.`
        );
    }

    return {
        puuid: riotAccount.data.puuid,
        gameName: riotAccount.data.gameName,
        tagLine: riotAccount.data.tagLine,
        region
    };
};

const fetchLiveStatsUncached = async (
    account: ResolvedAccount,
    queue: LiveQueue,
    games: number,
    showStreaks: boolean
): Promise<LiveStatsResponse> => {
    const { puuid, region } = account;

    const [summonerRes, leagueRes] = await Promise.all([
        api[region].summoner.byPuuid(puuid),
        api[region].league.byPuuid(puuid)
    ]);

    if (!summonerRes.status) {
        throw new LiveStatsError(
            summonerRes.code === 404 ? 404 : 502,
            `Failed to fetch summoner profile (${summonerRes.code}).`
        );
    }

    if (!leagueRes.status) {
        throw new LiveStatsError(502, `Failed to fetch ranked data (${leagueRes.code}).`);
    }

    const wantedQueues = new Set<string>();
    if (queue === 'solo' || queue === 'both') wantedQueues.add('RANKED_SOLO_5x5');
    if (queue === 'flex' || queue === 'both') wantedQueues.add('RANKED_FLEX_SR');

    const filteredRanks = leagueRes.data
        .filter(
            (r): r is typeof r & { queueType: 'RANKED_SOLO_5x5' | 'RANKED_FLEX_SR' } =>
                (r.queueType === 'RANKED_SOLO_5x5' || r.queueType === 'RANKED_FLEX_SR') &&
                wantedQueues.has(r.queueType)
        )
        .sort((a, b) =>
            a.queueType === 'RANKED_SOLO_5x5'
                ? -1
                : b.queueType === 'RANKED_SOLO_5x5'
                  ? 1
                  : 0
        );

    const ranks: LiveRankEntry[] = await Promise.all(
        filteredRanks.map(async (r) => {
            const queueId = r.queueType === 'RANKED_SOLO_5x5' ? 420 : 440;
            const totalGames = r.wins + r.losses;
            const winrate =
                totalGames > 0 ? Math.round((r.wins / totalGames) * 1000) / 10 : 0;

            const streak = showStreaks
                ? await getRecentStreakForQueue(puuid, region, queueId)
                : null;

            return {
                queueType: r.queueType,
                queueKey: r.queueType === 'RANKED_SOLO_5x5' ? 'solo' : 'flex',
                tier: r.tier,
                rank: r.rank,
                leaguePoints: r.leaguePoints,
                wins: r.wins,
                losses: r.losses,
                winrate,
                streak
            };
        })
    );

    const recentGames: LiveMatchEntry[] = [];
    if (games > 0) {
        const matchQueueFilter =
            queue === 'solo' ? '420' : queue === 'flex' ? '440' : undefined;

        const idsRes = await api[region].match.ids(puuid, {
            start: 0,
            count: games,
            queue: matchQueueFilter
        });

        if (idsRes.status && idsRes.data.length > 0) {
            const matchResults = await Promise.all(
                idsRes.data.map(async (matchId): Promise<LiveMatchEntry | null> => {
                    try {
                        const matchRes = await api[region].match.match(matchId);
                        if (!matchRes.status) return null;

                        const participant = matchRes.data.info.participants.find(
                            (p) => p.puuid === puuid
                        );
                        if (!participant) return null;

                        let lpGain: number | null = null;
                        if (
                            matchRes.data.info.queueId === 420 ||
                            matchRes.data.info.queueId === 440
                        ) {
                            try {
                                const lpDetails = await getLpDetails(
                                    matchId,
                                    matchRes.data.info.queueId,
                                    puuid,
                                    region
                                );
                                lpGain = lpDetails.gain;
                            } catch {
                                lpGain = null;
                            }
                        }

                        return {
                            matchId,
                            championName: participant.championName,
                            win: participant.win,
                            kills: participant.kills,
                            deaths: participant.deaths,
                            assists: participant.assists,
                            queueId: matchRes.data.info.queueId,
                            gameDuration: matchRes.data.info.gameDuration,
                            gameEndTimestamp: Number(
                                matchRes.data.info.gameEndTimestamp ??
                                    matchRes.data.info.gameCreation
                            ),
                            lpGain
                        };
                    } catch {
                        return null;
                    }
                })
            );

            for (const entry of matchResults) {
                if (entry) recentGames.push(entry);
            }
        }
    }

    let recentSummary: LiveStatsResponse['recentSummary'] = null;
    if (recentGames.length > 0) {
        const wins = recentGames.filter((g) => g.win).length;
        const losses = recentGames.length - wins;
        const winrate = Math.round((wins / recentGames.length) * 1000) / 10;
        const lpValues = recentGames
            .map((g) => g.lpGain)
            .filter((v): v is number => v !== null);
        const netLp =
            lpValues.length > 0 ? lpValues.reduce((sum, v) => sum + v, 0) : null;

        recentSummary = {
            wins,
            losses,
            winrate,
            netLp
        };
    }

    return {
        gameName: account.gameName,
        tagLine: account.tagLine,
        region: account.region,
        profileIconId: summonerRes.data.profileIconId,
        summonerLevel: summonerRes.data.summonerLevel,
        ranks,
        recentGames,
        recentSummary,
        updatedAt: Date.now()
    };
};

export const getLiveStats = async (params: {
    gameName: string;
    tagLine: string;
    region?: Region | null;
    queue: LiveQueue;
    games: number;
    showStreaks: boolean;
}): Promise<LiveStatsResponse> => {
    const account = await resolveLiveAccount(
        params.gameName,
        params.tagLine,
        params.region
    );

    const cacheKey = `${account.region}:${account.puuid}:${params.queue}:${params.games}:${params.showStreaks}`;
    const cached = statsCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
        return cached.data;
    }

    const existing = inFlightRequests.get(cacheKey);
    if (existing) {
        return existing;
    }

    const promise = fetchLiveStatsUncached(
        account,
        params.queue,
        params.games,
        params.showStreaks
    )
        .then((data) => {
            setCache(cacheKey, data);
            return data;
        })
        .finally(() => {
            inFlightRequests.delete(cacheKey);
        });

    inFlightRequests.set(cacheKey, promise);
    return promise;
};
