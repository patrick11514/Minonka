import { Region } from '$/lib/Riot/types';
import { LiveOverlayOptions } from './liveOptions';

export interface LiveOverlayRenderParams {
    gameName: string;
    tagLine: string | null;
    region: Region | null;
    options: LiveOverlayOptions;
}

const safeJsonForScript = (value: unknown): string =>
    JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

export const renderLiveOverlay = (params: LiveOverlayRenderParams): string => {
    const configJson = safeJsonForScript({
        gameName: params.gameName,
        tagLine: params.tagLine,
        region: params.region,
        options: params.options
    });

    const title = params.tagLine
        ? `${params.gameName}#${params.tagLine} - Live Stats`
        : `${params.gameName} - Live Stats`;

    return `<!DOCTYPE html>
<html lang="${params.options.lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title.replace(/[<>&"]/g, '')}</title>
<style>
*, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

html, body {
    background: transparent !important;
    overflow: hidden;
    width: 100%;
    height: 100%;
    -webkit-font-smoothing: antialiased;
}

body {
    padding: 12px;
    font-family: var(--font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
    color: var(--text-primary, #f4f4f5);
}

#overlay-scale {
    display: inline-block;
    transform: scale(var(--overlay-scale, 1));
    transform-origin: top left;
}

/* Base Theme Variables (Modern Dark default) */
.widget {
    --card-bg: #18181b;
    --card-border: 1px solid #27272a;
    --card-radius: 14px;
    --card-shadow: 0 14px 34px rgba(0, 0, 0, 0.55);
    --card-blur: blur(12px);
    --text-primary: #f4f4f5;
    --text-secondary: #a1a1aa;
    --text-muted: #71717a;
    --badge-bg: #27272a;
    --badge-border: 1px solid #3f3f46;
    --badge-text: #e4e4e7;
    --badge-radius: 8px;
    --subcard-bg: rgba(255, 255, 255, 0.04);
    --subcard-border: 1px solid rgba(255, 255, 255, 0.08);
    --accent: #3b82f6;
    --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;

    background: var(--card-bg);
    border: var(--card-border);
    border-radius: var(--card-radius);
    box-shadow: var(--card-shadow);
    backdrop-filter: var(--card-blur);
    -webkit-backdrop-filter: var(--card-blur);
    color: var(--text-primary);
    font-family: var(--font-family);
    padding: 14px 18px;
    display: inline-flex;
    flex-direction: column;
    gap: 12px;
    min-width: 240px;
    animation: fadeSlideIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* Theme: Clean (Transparent) */
.widget[data-style="clean"] {
    --card-bg: transparent;
    --card-border: none;
    --card-radius: 0px;
    --card-shadow: none;
    --card-blur: none;
    --subcard-bg: rgba(0, 0, 0, 0.35);
    --subcard-border: 1px solid rgba(255, 255, 255, 0.14);
    padding: 4px 6px;
}

.widget[data-style="clean"] .tier-text,
.widget[data-style="clean"] .lp-text,
.widget[data-style="clean"] .wr-text,
.widget[data-style="clean"] .queue-label,
.widget[data-style="clean"] .player-name {
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9), 0 0 2px rgba(0, 0, 0, 0.95);
}

.widget[data-style="clean"] .rank-emblem {
    filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.8));
}

/* Theme: Stylish Accent */
.widget[data-style="stylish"] {
    --card-bg: #111318;
    --card-border: 1px solid #222631;
    --card-radius: 10px;
    --card-shadow: 0 12px 28px rgba(0, 0, 0, 0.5);
    --text-secondary: #9ca3af;
    --badge-bg: #1e222d;
    --badge-border: 1px solid #2e3444;
    border-left: 4px solid var(--tier-color, var(--accent));
}

/* Theme: Compact Bar */
.widget[data-style="compact"] {
    --card-bg: #090a0d;
    --card-border: 1px solid #222631;
    --card-radius: 2px;
    --card-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
    --badge-bg: #15181f;
    --badge-border: 1px solid #222631;
    --badge-radius: 2px;
    --font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    padding: 8px 14px;
    gap: 8px;
}

/* Theme: Minimal Light */
.widget[data-style="minimal"] {
    --card-bg: #ffffff;
    --card-border: 1px solid #e4e4e7;
    --card-radius: 14px;
    --card-shadow: 0 10px 26px rgba(0, 0, 0, 0.16);
    --card-blur: none;
    --text-primary: #18181b;
    --text-secondary: #52525b;
    --text-muted: #71717a;
    --badge-bg: #f4f4f5;
    --badge-border: 1px solid #d4d4d8;
    --badge-text: #18181b;
    --subcard-bg: #f4f4f5;
    --subcard-border: 1px solid #e4e4e7;
}

/* Theme: Glassmorphism */
.widget[data-style="glass"] {
    --card-bg: rgba(10, 12, 18, 0.35);
    --card-border: 1px solid rgba(255, 255, 255, 0.22);
    --card-radius: 18px;
    --card-shadow: 0 16px 36px rgba(0, 0, 0, 0.45);
    --card-blur: blur(22px);
    --text-secondary: rgba(255, 255, 255, 0.78);
    --badge-bg: rgba(255, 255, 255, 0.14);
    --badge-border: 1px solid rgba(255, 255, 255, 0.24);
    --badge-radius: 999px;
    --subcard-bg: rgba(255, 255, 255, 0.08);
    --subcard-border: 1px solid rgba(255, 255, 255, 0.16);
}

/* Theme: Neon Purple */
.widget[data-style="neon"] {
    --card-bg: #0d001a;
    --card-border: 1px solid rgba(183, 0, 255, 0.65);
    --card-radius: 14px;
    --card-shadow: 0 0 22px rgba(183, 0, 255, 0.35);
    --text-primary: #f3d9ff;
    --text-secondary: #c77dff;
    --badge-bg: rgba(183, 0, 255, 0.2);
    --badge-border: 1px solid rgba(183, 0, 255, 0.6);
    --badge-text: #e0aaff;
    --accent: #b700ff;
}

/* Theme: Retro Orange */
.widget[data-style="retro"] {
    --card-bg: #1a0a00;
    --card-border: 2px solid #ff6b00;
    --card-radius: 8px;
    --card-shadow: 0 0 18px rgba(255, 107, 0, 0.3);
    --text-primary: #ffcc00;
    --text-secondary: #ff9500;
    --text-muted: #cc7700;
    --badge-bg: rgba(255, 107, 0, 0.2);
    --badge-border: 1px solid #ff6b00;
    --badge-text: #ffcc00;
    --badge-radius: 2px;
    --font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --accent: #ff6b00;
}

/* Theme: Vibrant Gradient */
.widget[data-style="vibrant"] {
    --card-bg: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    --card-border: 1px solid rgba(79, 195, 247, 0.42);
    --card-radius: 18px;
    --card-shadow: 0 0 24px rgba(79, 195, 247, 0.22);
    --text-primary: #ffffff;
    --text-secondary: #90caf9;
    --badge-bg: rgba(79, 195, 247, 0.16);
    --badge-border: 1px solid rgba(79, 195, 247, 0.42);
    --badge-text: #4fc3f7;
    --accent: #4fc3f7;
}

/* Theme: Bubble Pill */
.widget[data-style="bubble"] {
    --card-bg: #161b22;
    --card-border: 1px solid rgba(255, 255, 255, 0.16);
    --card-radius: 28px;
    --card-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
    --badge-bg: rgba(255, 255, 255, 0.1);
    --badge-border: 1px solid rgba(255, 255, 255, 0.16);
    --badge-radius: 999px;
    --accent: #a855f7;
    padding: 14px 22px;
}

/* Borderless toggle override */
.widget[data-border="false"] {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    padding: 4px 6px;
}

.widget[data-border="false"] .tier-text,
.widget[data-border="false"] .lp-text,
.widget[data-border="false"] .wr-text,
.widget[data-border="false"] .queue-label,
.widget[data-border="false"] .player-name {
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9), 0 0 2px rgba(0, 0, 0, 0.95);
}

/* Tier accent colors */
[data-tier="IRON"] { --tier-color: #8c8279; }
[data-tier="BRONZE"] { --tier-color: #b87344; }
[data-tier="SILVER"] { --tier-color: #9bb1c0; }
[data-tier="GOLD"] { --tier-color: #e5b84b; }
[data-tier="PLATINUM"] { --tier-color: #3dc9b0; }
[data-tier="EMERALD"] { --tier-color: #2ecc71; }
[data-tier="DIAMOND"] { --tier-color: #5b9bff; }
[data-tier="MASTER"] { --tier-color: #c653ff; }
[data-tier="GRANDMASTER"] { --tier-color: #ef4444; }
[data-tier="CHALLENGER"] { --tier-color: #facc15; }
[data-tier="UNRANKED"] { --tier-color: #71717a; }

/* Rank Layout */
.ranks-grid {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 18px;
}

.rank-item {
    display: flex;
    align-items: center;
    gap: 12px;
}

.ranks-grid.multi .rank-item + .rank-item {
    padding-left: 18px;
    border-left: 1px solid rgba(255, 255, 255, 0.12);
}

.widget[data-style="minimal"] .ranks-grid.multi .rank-item + .rank-item {
    border-left-color: rgba(0, 0, 0, 0.12);
}

.rank-emblem {
    width: 64px;
    height: 64px;
    object-fit: contain;
    flex-shrink: 0;
    transition: transform 0.3s ease;
}

.widget[data-style="compact"] .rank-emblem {
    width: 40px;
    height: 40px;
}

.rank-info {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.queue-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-secondary);
}

.rank-headline {
    display: flex;
    align-items: baseline;
    gap: 8px;
    flex-wrap: wrap;
}

.tier-text {
    font-size: 20px;
    font-weight: 800;
    letter-spacing: 0.01em;
    color: var(--tier-color, var(--text-primary));
    line-height: 1.1;
}

.widget[data-style="compact"] .tier-text {
    font-size: 16px;
}

.lp-text {
    font-size: 15px;
    font-weight: 700;
    color: var(--text-primary);
}

.lp-changed {
    animation: lpPulse 0.9s ease;
}

.rank-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    font-size: 13px;
    color: var(--text-secondary);
}

.wr-good { color: #4ade80; font-weight: 700; }
.wr-bad { color: #f87171; font-weight: 700; }
.wr-neutral { color: var(--text-primary); font-weight: 700; }

.streak-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border-radius: var(--badge-radius);
    font-size: 11px;
    font-weight: 700;
    animation: streakGlow 2.4s ease-in-out infinite;
}

.streak-badge.win {
    background: rgba(34, 197, 94, 0.18);
    border: 1px solid rgba(34, 197, 94, 0.5);
    color: #4ade80;
}

.streak-badge.loss {
    background: rgba(239, 68, 68, 0.18);
    border: 1px solid rgba(239, 68, 68, 0.5);
    color: #f87171;
}

.streak-badge img {
    width: 13px;
    height: 13px;
    object-fit: contain;
}

/* Profile Layout */
.profile-header {
    display: flex;
    align-items: center;
    gap: 14px;
}

.avatar-wrap {
    position: relative;
    width: 56px;
    height: 56px;
    flex-shrink: 0;
}

.avatar-img {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    border: 2px solid var(--tier-color, var(--accent));
    object-fit: cover;
    display: block;
}

.level-pill {
    position: absolute;
    bottom: -4px;
    left: 50%;
    transform: translateX(-50%);
    background: #18181b;
    color: #f4f4f5;
    border: 1px solid var(--tier-color, var(--accent));
    border-radius: 999px;
    font-size: 10px;
    font-weight: 800;
    padding: 1px 6px;
    line-height: 1.2;
}

.player-identity {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.player-name-row {
    display: flex;
    align-items: baseline;
    gap: 6px;
}

.player-name {
    font-size: 20px;
    font-weight: 800;
    color: var(--text-primary);
}

.player-tag {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-secondary);
}

.region-badge {
    display: inline-block;
    align-self: flex-start;
    padding: 2px 7px;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    background: var(--badge-bg);
    border: var(--badge-border);
    color: var(--badge-text);
    border-radius: var(--badge-radius);
}

/* Recent Games Section */
.recent-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 8px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.widget[data-style="minimal"] .recent-section {
    border-top-color: rgba(0, 0, 0, 0.1);
}

.recent-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    font-size: 12px;
    font-weight: 700;
    color: var(--text-secondary);
}

.recent-summary {
    display: flex;
    align-items: center;
    gap: 8px;
}

.games-row {
    display: flex;
    align-items: stretch;
    gap: 8px;
    flex-wrap: nowrap;
}

.game-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 6px 7px;
    min-width: 62px;
    background: var(--subcard-bg);
    border: var(--subcard-border);
    border-radius: 10px;
    border-top: 3px solid transparent;
    animation: tilePopIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.game-tile.win {
    border-top-color: #22c55e;
    background: rgba(34, 197, 94, 0.1);
}

.game-tile.loss {
    border-top-color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
}

.game-champ {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    object-fit: cover;
}

.game-kda {
    font-size: 11px;
    font-weight: 700;
    color: var(--text-primary);
    white-space: nowrap;
}

.game-lp {
    font-size: 10px;
    font-weight: 800;
    white-space: nowrap;
}

.game-lp.pos { color: #4ade80; }
.game-lp.neg { color: #f87171; }
.game-lp.neutral { color: var(--text-muted); }

.status-box {
    font-size: 13px;
    color: var(--text-secondary);
    padding: 6px 2px;
}

.status-box.error {
    color: #f87171;
}

@keyframes fadeSlideIn {
    from {
        opacity: 0;
        transform: translateY(6px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes tilePopIn {
    from {
        opacity: 0;
        transform: translateY(8px) scale(0.94);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

@keyframes lpPulse {
    0% { transform: scale(1); color: #facc15; }
    40% { transform: scale(1.12); color: #facc15; }
    100% { transform: scale(1); }
}

@keyframes streakGlow {
    0%, 100% { filter: brightness(1); }
    50% { filter: brightness(1.18); }
}
</style>
</head>
<body>
<div id="overlay-scale">
    <div id="widget" class="widget" data-style="${params.options.style}" data-border="${params.options.showBorder}">
        <div class="status-box" id="status-msg">Loading...</div>
    </div>
</div>

<script id="live-config" type="application/json">${configJson}</script>
<script>
(function () {
    const config = JSON.parse(document.getElementById('live-config').textContent);
    const opts = config.options;
    const scaleEl = document.getElementById('overlay-scale');
    const widgetEl = document.getElementById('widget');
    scaleEl.style.setProperty('--overlay-scale', String(opts.scale || 1));

    const TEXT = opts.lang === 'cs'
        ? {
            solo: 'Solo/Duo',
            flex: 'Flex',
            unranked: 'Bez ranku',
            lastGames: 'Posledních',
            gamesUnit: 'her',
            missingTag: 'Chybí tag hráče (např. #Czech)',
            loading: 'Načítání statistik...'
        }
        : {
            solo: 'Solo/Duo',
            flex: 'Flex',
            unranked: 'Unranked',
            lastGames: 'Last',
            gamesUnit: 'games',
            missingTag: 'Missing player tag (e.g. #Czech)',
            loading: 'Loading stats...'
        };

    const APEX_TIERS = new Set(['MASTER', 'GRANDMASTER', 'CHALLENGER']);

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
    }

    function formatTier(tier, rank) {
        if (!tier || tier === 'UNRANKED') return TEXT.unranked;
        const pretty = tier.charAt(0).toUpperCase() + tier.slice(1).toLowerCase();
        return APEX_TIERS.has(tier.toUpperCase()) ? pretty : pretty + ' ' + rank;
    }

    function wrClass(wr) {
        if (wr >= 52) return 'wr-good';
        if (wr <= 48) return 'wr-bad';
        return 'wr-neutral';
    }

    function resolveTagLine() {
        if (config.tagLine) return config.tagLine;
        const hash = window.location.hash ? window.location.hash.slice(1) : '';
        if (!hash) return null;
        try {
            return decodeURIComponent(hash);
        } catch {
            return hash;
        }
    }

    function buildApiUrl(tagLine) {
        const basePath = config.region
            ? '/api/live/' + encodeURIComponent(config.region) + '/' + encodeURIComponent(config.gameName) + '/' + encodeURIComponent(tagLine)
            : '/api/live/' + encodeURIComponent(config.gameName) + '/' + encodeURIComponent(tagLine);

        const params = new URLSearchParams();
        params.set('queue', opts.queue);
        params.set('games', String(opts.games));
        params.set('show_streaks', String(opts.showStreaks));
        return basePath + '?' + params.toString();
    }

    function renderRankCard(rankData, prevLpMap) {
        const tierKey = rankData ? rankData.tier.toUpperCase() : 'UNRANKED';
        const item = el('div', 'rank-item');
        item.dataset.tier = tierKey;

        if (opts.showRank && tierKey !== 'UNRANKED') {
            const img = el('img', 'rank-emblem');
            img.src = '/assets/rank/' + encodeURIComponent(tierKey.toLowerCase()) + '.png';
            img.alt = tierKey;
            item.appendChild(img);
        }

        const info = el('div', 'rank-info');
        const queueText = rankData
            ? (rankData.queueKey === 'solo' ? TEXT.solo : TEXT.flex)
            : (opts.queue === 'flex' ? TEXT.flex : TEXT.solo);
        info.appendChild(el('div', 'queue-label', queueText));

        const headline = el('div', 'rank-headline');
        headline.appendChild(
            el('span', 'tier-text', rankData ? formatTier(rankData.tier, rankData.rank) : TEXT.unranked)
        );

        if (rankData) {
            const lpEl = el('span', 'lp-text', rankData.leaguePoints + ' LP');
            const prevLp = prevLpMap.get(rankData.queueKey);
            if (prevLp !== undefined && prevLp !== rankData.leaguePoints) {
                lpEl.classList.add('lp-changed');
            }
            headline.appendChild(lpEl);
        }
        info.appendChild(headline);

        if (rankData && (opts.showWr || (opts.showStreaks && rankData.streak))) {
            const meta = el('div', 'rank-meta');
            if (opts.showWr) {
                meta.appendChild(el('span', 'wr-text', rankData.wins + 'W - ' + rankData.losses + 'L'));
                meta.appendChild(el('span', wrClass(rankData.winrate), rankData.winrate + '% WR'));
            }
            if (opts.showStreaks && rankData.streak) {
                const badge = el('span', 'streak-badge ' + rankData.streak.type);
                const icon = el('img');
                icon.src = '/assets/other/' + (rankData.streak.type === 'win' ? 'winstreak' : 'lossstreak') + '.png';
                icon.alt = rankData.streak.type;
                badge.appendChild(icon);
                badge.appendChild(
                    el('span', '', rankData.streak.count + (rankData.streak.type === 'win' ? 'W' : 'L'))
                );
                meta.appendChild(badge);
            }
            info.appendChild(meta);
        }

        item.appendChild(info);
        return item;
    }

    function renderRecentGames(data) {
        const section = el('div', 'recent-section');
        const header = el('div', 'recent-header');
        header.appendChild(
            el('span', '', TEXT.lastGames + ' ' + data.recentGames.length + ' ' + TEXT.gamesUnit)
        );

        if (data.recentSummary) {
            const sum = el('div', 'recent-summary');
            if (opts.showWr) {
                sum.appendChild(
                    el('span', '', data.recentSummary.wins + 'W - ' + data.recentSummary.losses + 'L')
                );
                sum.appendChild(
                    el('span', wrClass(data.recentSummary.winrate), data.recentSummary.winrate + '%')
                );
            }
            if (data.recentSummary.netLp !== null) {
                const sign = data.recentSummary.netLp > 0 ? '+' : '';
                const cls = data.recentSummary.netLp > 0 ? 'game-lp pos' : data.recentSummary.netLp < 0 ? 'game-lp neg' : 'game-lp neutral';
                sum.appendChild(el('span', cls, sign + data.recentSummary.netLp + ' LP'));
            }
            header.appendChild(sum);
        }
        section.appendChild(header);

        const row = el('div', 'games-row');
        data.recentGames.forEach(function (g, idx) {
            const tile = el('div', 'game-tile ' + (g.win ? 'win' : 'loss'));
            tile.style.animationDelay = (idx * 55) + 'ms';

            const champ = el('img', 'game-champ');
            champ.src = '/assets/champion/' + encodeURIComponent(g.championName) + '.png';
            champ.alt = g.championName;
            tile.appendChild(champ);

            tile.appendChild(el('div', 'game-kda', g.kills + '/' + g.deaths + '/' + g.assists));

            if (g.lpGain !== null) {
                const sign = g.lpGain > 0 ? '+' : '';
                const cls = g.lpGain > 0 ? 'game-lp pos' : g.lpGain < 0 ? 'game-lp neg' : 'game-lp neutral';
                tile.appendChild(el('div', cls, sign + g.lpGain + ' LP'));
            } else {
                tile.appendChild(el('div', 'game-lp ' + (g.win ? 'pos' : 'neg'), g.win ? 'WIN' : 'LOSS'));
            }

            row.appendChild(tile);
        });

        section.appendChild(row);
        return section;
    }

    let lastSignature = '';
    const lastLpByQueue = new Map();

    function renderStats(data) {
        const sig = JSON.stringify({
            gameName: data.gameName,
            tagLine: data.tagLine,
            profileIconId: data.profileIconId,
            summonerLevel: data.summonerLevel,
            ranks: data.ranks,
            recentGames: data.recentGames
        });
        if (sig === lastSignature) return;
        lastSignature = sig;

        const primaryTier = data.ranks.length > 0 ? data.ranks[0].tier.toUpperCase() : 'UNRANKED';
        widgetEl.dataset.tier = primaryTier;
        widgetEl.replaceChildren();

        if (opts.mode === 'profile') {
            const header = el('div', 'profile-header');
            const avatarWrap = el('div', 'avatar-wrap');
            const avatar = el('img', 'avatar-img');
            avatar.src = '/assets/profileicon/' + encodeURIComponent(String(data.profileIconId)) + '.png';
            avatar.alt = data.gameName;
            avatarWrap.appendChild(avatar);
            avatarWrap.appendChild(el('span', 'level-pill', data.summonerLevel));
            header.appendChild(avatarWrap);

            const idBox = el('div', 'player-identity');
            const nameRow = el('div', 'player-name-row');
            nameRow.appendChild(el('span', 'player-name', data.gameName));
            nameRow.appendChild(el('span', 'player-tag', '#' + data.tagLine));
            idBox.appendChild(nameRow);
            idBox.appendChild(el('span', 'region-badge', data.region));
            header.appendChild(idBox);
            widgetEl.appendChild(header);

            if (opts.showRank) {
                const ranksGrid = el('div', 'ranks-grid' + (data.ranks.length > 1 ? ' multi' : ''));
                if (data.ranks.length === 0) {
                    ranksGrid.appendChild(renderRankCard(null, lastLpByQueue));
                } else {
                    data.ranks.forEach(function (r) {
                        ranksGrid.appendChild(renderRankCard(r, lastLpByQueue));
                    });
                }
                widgetEl.appendChild(ranksGrid);
            }
        } else {
            const ranksGrid = el('div', 'ranks-grid' + (data.ranks.length > 1 ? ' multi' : ''));
            if (data.ranks.length === 0) {
                ranksGrid.appendChild(renderRankCard(null, lastLpByQueue));
            } else {
                data.ranks.forEach(function (r) {
                    ranksGrid.appendChild(renderRankCard(r, lastLpByQueue));
                });
            }
            widgetEl.appendChild(ranksGrid);
        }

        if (opts.games > 0 && data.recentGames.length > 0) {
            widgetEl.appendChild(renderRecentGames(data));
        }

        data.ranks.forEach(function (r) {
            lastLpByQueue.set(r.queueKey, r.leaguePoints);
        });
    }

    function renderError(message) {
        lastSignature = '';
        widgetEl.replaceChildren(el('div', 'status-box error', message));
    }

    async function fetchAndRender() {
        const tagLine = resolveTagLine();
        if (!tagLine) {
            renderError(TEXT.missingTag);
            return;
        }

        try {
            const res = await fetch(buildApiUrl(tagLine), { cache: 'no-store' });
            const payload = await res.json();
            if (!res.ok) {
                renderError(payload.error || 'Error ' + res.status);
                return;
            }
            renderStats(payload);
        } catch {
            renderError('Failed to load live stats.');
        }
    }

    window.addEventListener('hashchange', fetchAndRender);
    fetchAndRender();
    setInterval(fetchAndRender, Math.max(30, opts.refresh || 60) * 1000);
})();
</script>
</body>
</html>`;
};
