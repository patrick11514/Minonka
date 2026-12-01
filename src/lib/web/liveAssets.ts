import type { Request, Response, Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';

const ASSETS_ROOT = path.resolve(process.cwd(), 'assets');

const ALLOWED_RANK_TIERS: Record<string, string> = {
    iron: 'Rank=Iron.png',
    bronze: 'Rank=Bronze.png',
    silver: 'Rank=Silver.png',
    gold: 'Rank=Gold.png',
    platinum: 'Rank=Platinum.png',
    emerald: 'Rank=Emerald.png',
    diamond: 'Rank=Diamond.png',
    master: 'Rank=Master.png',
    grandmaster: 'Rank=Grandmaster.png',
    challenger: 'Rank=Challenger.png'
};

const ALLOWED_OTHER_ASSETS: Record<string, string> = {
    winstreak: 'winstreak.png',
    lossstreak: 'lossstreak.png',
    level: 'level.png'
};

const PROFILE_ICON_RE = /^\d{1,6}$/;
const CHAMPION_NAME_RE = /^[A-Za-z0-9_]{1,40}$/;

const sendPngFile = async (res: Response, filePath: string): Promise<void> => {
    const resolved = path.resolve(filePath);
    if (!resolved.startsWith(ASSETS_ROOT + path.sep)) {
        res.status(400).end();
        return;
    }

    try {
        await fs.access(resolved);
    } catch {
        res.status(404).end();
        return;
    }

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(resolved);
};

export const registerLiveAssetRoutes = (router: Router): void => {
    router.get('/assets/rank/:tier.png', async (req: Request, res: Response) => {
        const tierKey = String(req.params.tier ?? '').toLowerCase();
        const fileName = ALLOWED_RANK_TIERS[tierKey];
        if (!fileName) {
            res.status(404).end();
            return;
        }

        const filePath = path.join(
            ASSETS_ROOT,
            'ranks',
            'Ranked Emblems Latest',
            fileName
        );
        await sendPngFile(res, filePath);
    });

    router.get('/assets/profileicon/:id.png', async (req: Request, res: Response) => {
        const id = String(req.params.id ?? '');
        if (!PROFILE_ICON_RE.test(id)) {
            res.status(400).end();
            return;
        }

        const filePath = path.join(
            ASSETS_ROOT,
            'ddragon',
            '_ROOT_',
            'img',
            'profileicon',
            `${id}.png`
        );
        await sendPngFile(res, filePath);
    });

    router.get('/assets/champion/:name.png', async (req: Request, res: Response) => {
        const name = String(req.params.name ?? '');
        if (!CHAMPION_NAME_RE.test(name)) {
            res.status(400).end();
            return;
        }

        const filePath = path.join(
            ASSETS_ROOT,
            'ddragon',
            '_ROOT_',
            'img',
            'champion',
            `${name}.png`
        );
        await sendPngFile(res, filePath);
    });

    router.get('/assets/other/:name.png', async (req: Request, res: Response) => {
        const key = String(req.params.name ?? '').toLowerCase();
        const fileName = ALLOWED_OTHER_ASSETS[key];
        if (!fileName) {
            res.status(404).end();
            return;
        }

        const filePath = path.join(ASSETS_ROOT, 'other', fileName);
        await sendPngFile(res, filePath);
    });
};
