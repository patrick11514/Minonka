import { AccountCommand } from '$/lib/AccountCommand';
import { getLocale, replacePlaceholders } from '$/lib/langs';
import Logger from '$/lib/logger';
import api from '$/lib/Riot/api';
import { formatErrorResponse } from '$/lib/Riot/baseRequest';
import { getRecentStreakForQueue } from '$/lib/Riot/streak';
import { Rank, Region } from '$/lib/Riot/types';
import { canSendToChannel, getHighestRank } from '$/lib/utilities';
import { Account } from '$/types/database';
import { BannerType } from '$/types/worker/BannerType';
import { SummonerTaskInput } from '$/types/worker/SummonerTaskInput';
import {
    CacheType,
    ChatInputCommandInteraction,
    Locale,
    Message,
    MessageFlags,
    RepliableInteraction
} from 'discord.js';
import { Selectable } from 'kysely';
import fs from 'node:fs/promises';

const l = new Logger('Summoner', 'green');

export default class Summoner extends AccountCommand {
    constructor() {
        super('summoner', 'Show information about your account', {
            me: {
                description: 'Show information about your account',
                localizedDescription: {
                    [Locale.Czech]: 'Zobrazí informace o tvém účtu'
                }
            },
            name: {
                description: 'Show information about another account',
                localizedDescription: {
                    [Locale.Czech]: 'Zobrazí informace o jiném účtu'
                }
            },
            mention: {
                description: 'Show information about mentioned account',
                localizedDescription: {
                    [Locale.Czech]: 'Zobrazí informace o zmíněném účtu'
                }
            }
        });
        super.addLocalization(Locale.Czech, 'summoner', 'Zobrazí informace o tvém účtu');
    }

    async handler(interaction: ChatInputCommandInteraction) {
        await this.handleAccountCommand(interaction, l);
    }

    async onMenuSelect(
        interaction: RepliableInteraction<CacheType>,
        DBaccount: Selectable<Account>,
        region: Region
    ) {
        const lang = getLocale(interaction.locale);

        const accountName =
            DBaccount.gameName && DBaccount.tagLine
                ? `${DBaccount.gameName}#${DBaccount.tagLine}`
                : '';
        const initialHeader = accountName
            ? `<@${interaction.user.id}> ${accountName} (${lang.regions[region] ?? region}):\n`
            : `<@${interaction.user.id}> (${lang.regions[region] ?? region}):\n`;

        let publicMessage: Message<boolean> | undefined = undefined;
        if (interaction.isStringSelectMenu() && canSendToChannel(interaction)) {
            try {
                publicMessage = await interaction.channel.send({
                    content: initialHeader + lang.summoner.generatingImage
                });
                await interaction.reply({
                    content: lang.summoner.sentToChannel,
                    flags: MessageFlags.Ephemeral
                });
                await interaction.deleteReply();
            } catch {
                publicMessage = undefined;
                await interaction.deferReply();
            }
        } else {
            await interaction.deferReply();
        }

        const sendError = async (content: string) => {
            if (publicMessage) {
                await publicMessage.edit({ content });
            } else {
                await interaction.editReply({ content });
            }
        };

        const summoner = await api[region].summoner.byPuuid(DBaccount.puuid);
        if (!summoner.status) {
            await sendError(initialHeader + formatErrorResponse(lang, summoner));
            return;
        }

        const challenges = await api[region].challenges.byPuuid(summoner.data.puuid);
        if (!challenges.status) {
            await sendError(initialHeader + formatErrorResponse(lang, challenges));
            return;
        }

        const account = await api[region].account.byPuuid(summoner.data.puuid);
        if (!account.status) {
            await sendError(initialHeader + formatErrorResponse(lang, account));
            return;
        }

        const [highestRank, streak] = await Promise.all([
            getHighestRank(summoner.data.puuid, region, lang),
            getRecentStreakForQueue(summoner.data.puuid, region, 420).then(async (s) =>
                s ? s : getRecentStreakForQueue(summoner.data.puuid, region, 440)
            )
        ]);
        const bannerType = challenges.data.preferences.bannerAccent ?? 1;

        let banner: BannerType;
        if (bannerType === 2) {
            if (!highestRank) {
                banner = { default: 1 };
            } else {
                banner = 'ranked';
            }
        } else {
            banner = { default: bannerType };
        }

        const data = {
            puuid: summoner.data.puuid,
            region: region,
            level: summoner.data.summonerLevel,
            gameName: account.data.gameName,
            tagLine: account.data.tagLine,
            profileIconId: summoner.data.profileIconId,
            titleId: challenges.data.preferences.title ?? null,
            banner,
            crest: challenges.data.preferences.crestBorder ?? 1,
            prestigeCrest: challenges.data.preferences.prestigeCrestBorderLevel ?? 1,
            streak: streak || undefined,
            challenges: challenges.data.preferences.challengeIds ?? [],
            userChallenges: challenges.data.challenges,
            locale: interaction.locale,
            highestRank: highestRank ? new Rank(highestRank).toRust() : null
        } satisfies SummonerTaskInput;

        const header = `<@${interaction.user.id}> ${account.data.gameName}#${account.data.tagLine} (${lang.regions[region] ?? region}):\n`;

        try {
            const result = await process.workerServer.addJobWait('summoner', data);

            if (publicMessage) {
                await publicMessage.edit({
                    content: header,
                    files: [result]
                });
            } else {
                await interaction.editReply({
                    content: header,
                    files: [result]
                });
            }

            await fs.unlink(result);
        } catch (e) {
            if (e instanceof Error) {
                l.error(e);
                const content = header + replacePlaceholders(lang.workerError, e.message);
                if (publicMessage) {
                    await publicMessage.edit({ content });
                } else {
                    await interaction.editReply({ content });
                }

                process.discordBot.handleError(e, interaction);
                return;
            }

            const content = header + lang.genericError;
            if (publicMessage) {
                await publicMessage.edit({ content });
            } else {
                await interaction.editReply({ content });
            }

            process.discordBot.handleError(e, interaction);
            return;
        }
    }
}
