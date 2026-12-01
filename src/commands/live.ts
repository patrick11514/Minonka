import { AccountCommand } from '$/lib/AccountCommand';
import { getLocale, replacePlaceholders } from '$/lib/langs';
import Logger from '$/lib/logger';
import { Region } from '$/lib/Riot/types';
import { SubCommand } from '$/lib/SubCommand';
import {
    buildLiveConfiguratorUrl,
    buildLiveOverlayUrl,
    LIVE_THEME_LIST,
    LiveOverlayOptions,
    parseLiveOptions
} from '$/lib/web/liveOptions';
import { Account } from '$/types/database';
import { env } from '$/types/env';
import {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    CacheType,
    ChatInputCommandInteraction,
    Locale,
    MessageFlags,
    RepliableInteraction
} from 'discord.js';
import { Selectable } from 'kysely';

const l = new Logger('Live', 'cyan');

export default class Live extends AccountCommand<LiveOverlayOptions> {
    constructor() {
        super(
            'live',
            'Generate a live stream stats overlay link',
            {
                me: {
                    description: 'Generate a live stats overlay for your linked account',
                    localizedDescription: {
                        [Locale.Czech]:
                            'Vygeneruje živý stream overlay pro tvůj propojený účet'
                    }
                },
                name: {
                    description: 'Generate a live stats overlay for another player',
                    localizedDescription: {
                        [Locale.Czech]: 'Vygeneruje živý stream overlay pro jiného hráče'
                    }
                },
                mention: {
                    description: 'Generate a live stats overlay for a mentioned player',
                    localizedDescription: {
                        [Locale.Czech]:
                            'Vygeneruje živý stream overlay pro zmíněného hráče'
                    }
                }
            },
            {
                exampleUsage: {
                    default: '/live me mode:rank queue:solo style:clean',
                    locales: {
                        [Locale.Czech]: '/live já režim:rank fronta:solo styl:clean'
                    }
                }
            }
        );

        super.addLocalization(
            Locale.Czech,
            'live',
            'Vygeneruje odkaz na živý stream overlay se statistikami'
        );

        const subCommands: SubCommand[] = [
            this.meSubCommand,
            this.nameSubCommand,
            this.mentionSubCommand
        ];

        for (const sub of subCommands) {
            sub.addOption({
                type: 'STRING',
                name: 'mode',
                localizedName: { [Locale.Czech]: 'režim' },
                description: 'Overlay mode (rank or profile)',
                localizedDescription: {
                    [Locale.Czech]: 'Režim overlaye (rank nebo profil)'
                },
                required: false,
                choices: [
                    { name: 'Live Rank', value: 'rank' },
                    { name: 'Live Profile', value: 'profile' }
                ]
            });

            sub.addOption({
                type: 'STRING',
                name: 'queue',
                localizedName: { [Locale.Czech]: 'fronta' },
                description: 'Ranked queue to display',
                localizedDescription: {
                    [Locale.Czech]: 'Ranked fronta k zobrazení'
                },
                required: false,
                choices: [
                    { name: 'Solo/Duo', value: 'solo' },
                    { name: 'Flex', value: 'flex' },
                    { name: 'Both (Solo/Duo + Flex)', value: 'both' }
                ]
            });

            sub.addOption({
                type: 'STRING',
                name: 'style',
                localizedName: { [Locale.Czech]: 'styl' },
                description: 'Visual theme / style of the overlay',
                localizedDescription: {
                    [Locale.Czech]: 'Vizuální styl overlaye'
                },
                required: false,
                choices: LIVE_THEME_LIST.map((t) => ({
                    name: t.label,
                    value: t.id
                }))
            });

            sub.addOption({
                type: 'BOOLEAN',
                name: 'show_rank',
                localizedName: { [Locale.Czech]: 'zobrazit_rank' },
                description:
                    'Show rank emblem (Rank mode) or rank section (Profile mode)',
                localizedDescription: {
                    [Locale.Czech]:
                        'Zobrazit ikonu ranku (režim Rank) nebo sekci ranků (režim Profil)'
                },
                required: false
            });

            sub.addOption({
                type: 'BOOLEAN',
                name: 'show_wr',
                localizedName: { [Locale.Czech]: 'zobrazit_wr' },
                description: 'Show winrate and W/L record',
                localizedDescription: {
                    [Locale.Czech]: 'Zobrazit winrate a počet výher/proher'
                },
                required: false
            });

            sub.addOption({
                type: 'BOOLEAN',
                name: 'show_streaks',
                localizedName: { [Locale.Czech]: 'zobrazit_serie' },
                description: 'Show win/loss streak badges',
                localizedDescription: {
                    [Locale.Czech]: 'Zobrazit odznaky série výher/proher'
                },
                required: false
            });

            sub.addOption({
                type: 'INTEGER',
                name: 'games',
                localizedName: { [Locale.Czech]: 'hry' },
                description: 'Number of last played games to show (0-10)',
                localizedDescription: {
                    [Locale.Czech]: 'Počet posledních odehraných her k zobrazení (0-10)'
                },
                required: false,
                min: 0,
                max: 10
            });

            sub.addOption({
                type: 'BOOLEAN',
                name: 'show_border',
                localizedName: { [Locale.Czech]: 'zobrazit_ramecek' },
                description: 'Show card background & border (false for transparent)',
                localizedDescription: {
                    [Locale.Czech]:
                        'Zobrazit pozadí a rámeček karty (false pro průhledné)'
                },
                required: false
            });
        }
    }

    async handler(interaction: ChatInputCommandInteraction) {
        const mode = interaction.options.getString('mode') ?? undefined;
        const queue = interaction.options.getString('queue') ?? undefined;
        const style = interaction.options.getString('style') ?? undefined;
        const showRank = interaction.options.getBoolean('show_rank');
        const showWr = interaction.options.getBoolean('show_wr');
        const showStreaks = interaction.options.getBoolean('show_streaks');
        const games = interaction.options.getInteger('games');
        const showBorder = interaction.options.getBoolean('show_border');

        const langCode = interaction.locale === Locale.Czech ? 'cs' : 'en';

        const options = parseLiveOptions({
            mode,
            queue,
            style,
            show_rank: showRank !== null ? String(showRank) : undefined,
            show_wr: showWr !== null ? String(showWr) : undefined,
            show_streaks: showStreaks !== null ? String(showStreaks) : undefined,
            games: games !== null ? String(games) : undefined,
            show_border: showBorder !== null ? String(showBorder) : undefined,
            lang: langCode
        });

        await this.handleAccountCommand(interaction, l, options);
    }

    async onMenuSelect(
        interaction: RepliableInteraction<CacheType>,
        user: Selectable<Account>,
        region: Region,
        customData: LiveOverlayOptions
    ) {
        const lang = getLocale(interaction.locale);
        const overlayUrl = buildLiveOverlayUrl(
            env.WEBSERVER_BASE_URL,
            {
                gameName: user.gameName,
                tagLine: user.tagLine,
                region
            },
            customData
        );
        const configuratorUrl = buildLiveConfiguratorUrl(
            env.WEBSERVER_BASE_URL,
            {
                gameName: user.gameName,
                tagLine: user.tagLine,
                region
            },
            customData
        );

        const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
            new ButtonBuilder()
                .setLabel(lang.live.openOverlay)
                .setStyle(ButtonStyle.Link)
                .setURL(overlayUrl),
            new ButtonBuilder()
                .setLabel(lang.live.customizeOverlay)
                .setStyle(ButtonStyle.Link)
                .setURL(configuratorUrl)
        );

        const content = [
            `### ${replacePlaceholders(lang.live.title, `${user.gameName}#${user.tagLine} (${lang.regions[region] ?? region})`)}`,
            lang.live.description,
            `\`\`\`\n${overlayUrl}\n\`\`\``,
            `_${lang.live.obsTip}_`
        ].join('\n');

        await interaction.reply({
            flags: MessageFlags.Ephemeral,
            content,
            components: [row]
        });
    }
}
