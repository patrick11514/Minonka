import { ApplicationEmoji, Locale } from 'discord.js';
import fs from 'node:fs/promises';
import sharp from 'sharp';
import {
    AssetType,
    getAsset,
    getChampions,
    getRiotLanguageFromDiscordLocale
} from './Assets';
import Logger from './logger';

const l = new Logger('EmojiManager', 'blue');

const APPLICATION_MAX_EMOJIS = 2000;
const UPLOAD_DELAY_MS = 1000;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class EmojiManager {
    private cachedEmojis = new Map<string, ApplicationEmoji>();
    private syncPromise: Promise<void> | null = null;
    private fetchPromise: Promise<void> | null = null;
    private lastUploadAt = 0;

    private getApplication() {
        return process.client?.application ?? null;
    }

    private async waitForRateLimit() {
        if (this.lastUploadAt === 0) return;

        const elapsed = Date.now() - this.lastUploadAt;
        if (elapsed < UPLOAD_DELAY_MS) {
            await sleep(UPLOAD_DELAY_MS - elapsed);
        }
    }

    private async fetchAllEmojis() {
        if (this.fetchPromise) {
            return this.fetchPromise;
        }

        const application = this.getApplication();
        if (!application) {
            return;
        }

        this.fetchPromise = (async () => {
            try {
                const emojis = await application.emojis.fetch();
                const nextCache = new Map<string, ApplicationEmoji>();

                for (const emoji of emojis.values()) {
                    nextCache.set(emoji.name, emoji);
                }

                this.cachedEmojis = nextCache;
            } finally {
                this.fetchPromise = null;
            }
        })();

        return this.fetchPromise;
    }

    private async getChampions() {
        const champions = await getChampions(
            getRiotLanguageFromDiscordLocale(Locale.EnglishUS)
        );

        return champions ? Object.values(champions.data) : champions;
    }

    private async getMiscEmojis() {
        const emojis = [] as {
            name: string;
            image: Buffer;
        }[];

        //Masteries
        const masteryFiles = await fs.readdir('assets/mastery');
        const masteries = await masteryFiles.asyncMap(async (file) => {
            return {
                name: file.split('.')[0],
                image: await fs.readFile(`assets/mastery/${file}`)
            };
        });
        emojis.push(...masteries);

        return emojis;
    }

    private async syncItems<$SingleItem>(
        label: string,
        getFunction: () => Promise<$SingleItem[] | null>,
        itemName: (item: $SingleItem) => string,
        getItemAsset: (item: $SingleItem) => ReturnType<typeof getAsset>
    ): Promise<number> {
        const application = this.getApplication();
        if (!application) {
            return 0;
        }

        const items = await getFunction();
        if (!items) {
            l.error(`Failed to get ${label} items`);
            return 0;
        }

        const missing = items.filter((item) => !this.cachedEmojis.has(itemName(item)));

        let addedEmojis = 0;

        for (let i = 0; i < missing.length; i++) {
            const item = missing[i];
            const emojiName = itemName(item);

            if (this.cachedEmojis.size >= APPLICATION_MAX_EMOJIS) {
                const err = `Failed to upload ${label} emoji ${emojiName}: application emoji limit (${APPLICATION_MAX_EMOJIS}) reached`;
                l.error(err);
                await process.discordBot?.handleError(
                    new Error(err),
                    'EmojiManager Sync'
                );
                break;
            }

            try {
                const image = await getItemAsset(item);
                if (!image) {
                    l.error(
                        `Missing image asset for ${label} emoji ${emojiName}, skipping`
                    );
                    continue;
                }

                await this.waitForRateLimit();

                l.log(
                    `Uploading ${label} emoji ${emojiName} (${i + 1}/${missing.length})`
                );

                this.lastUploadAt = Date.now();
                const created = await application.emojis.create({
                    attachment: image,
                    name: emojiName
                });

                this.cachedEmojis.set(created.name, created);
                addedEmojis++;
            } catch (error) {
                l.error(`Failed to upload ${label} emoji ${emojiName}: ${error}`);
                await process.discordBot?.handleError(error, 'EmojiManager Sync');
            }
        }

        return addedEmojis;
    }

    async sync() {
        if (this.syncPromise) {
            return this.syncPromise;
        }

        this.syncPromise = this.syncInternal().finally(() => {
            this.syncPromise = null;
        });

        return this.syncPromise;
    }

    private async syncInternal() {
        l.start('Syncing emojis...');

        const application = this.getApplication();
        if (!application) {
            l.stopError('Discord application is not ready');
            return;
        }

        try {
            await this.fetchAllEmojis();

            let syncCount = 0;

            //Champion emojis
            syncCount += await this.syncItems(
                'champion',
                () => this.getChampions(),
                (item) => item.id,
                async (item) => getAsset(AssetType.DDRAGON_CHAMPION, item.image.full)
            );

            //Misc emojis
            syncCount += await this.syncItems(
                'misc',
                () => this.getMiscEmojis(),
                (item) => item.name,
                async (item) => {
                    return sharp(item.image)
                        .resize(128, 128, {
                            fit: 'inside',
                            withoutEnlargement: true
                        })
                        .png({ quality: 75, compressionLevel: 9 })
                        .toBuffer();
                }
            );

            l.stop(`Emojis synced! ${syncCount} emojis uploaded`);
        } catch (error) {
            l.stopError(`Failed to sync emojis: ${error}`);
            await process.discordBot?.handleError(error, 'EmojiManager Sync');
        }
    }

    async getEmoji(name: string): Promise<ApplicationEmoji | null> {
        if (!name) {
            return null;
        }

        const cached = this.cachedEmojis.get(name);
        if (cached) {
            return cached;
        }

        if (this.cachedEmojis.size === 0 && this.getApplication()) {
            await this.fetchAllEmojis();
            return this.cachedEmojis.get(name) ?? null;
        }

        return null;
    }
}
