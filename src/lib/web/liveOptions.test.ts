import assert from 'node:assert';
import test from 'node:test';
import {
    buildLiveConfiguratorUrl,
    buildLiveOverlayUrl,
    DEFAULT_LIVE_OPTIONS,
    parseLiveOptions,
    parseRegionParam
} from './liveOptions';

test('parseLiveOptions returns defaults for empty query', () => {
    const opts = parseLiveOptions({});
    assert.deepStrictEqual(opts, DEFAULT_LIVE_OPTIONS);
});

test('parseLiveOptions defaults games to 5 in profile mode and 0 in rank mode', () => {
    const profileOpts = parseLiveOptions({ mode: 'profile' });
    assert.strictEqual(profileOpts.mode, 'profile');
    assert.strictEqual(profileOpts.games, 5);

    const rankOpts = parseLiveOptions({ mode: 'rank' });
    assert.strictEqual(rankOpts.games, 0);
});

test('parseLiveOptions clamps games, refresh, and scale and ignores invalid enums', () => {
    const opts = parseLiveOptions({
        mode: 'invalid',
        queue: 'both',
        style: 'clean',
        show_rank: 'false',
        show_wr: '0',
        show_streaks: 'yes',
        show_border: 'off',
        games: '99',
        refresh: '5',
        scale: '10',
        lang: 'cs'
    });

    assert.strictEqual(opts.mode, 'rank');
    assert.strictEqual(opts.queue, 'both');
    assert.strictEqual(opts.style, 'clean');
    assert.strictEqual(opts.showRank, false);
    assert.strictEqual(opts.showWr, false);
    assert.strictEqual(opts.showStreaks, true);
    assert.strictEqual(opts.showBorder, false);
    assert.strictEqual(opts.games, 10);
    assert.strictEqual(opts.refresh, 30);
    assert.strictEqual(opts.scale, 2);
    assert.strictEqual(opts.lang, 'cs');
});

test('parseRegionParam validates regions case-insensitively', () => {
    assert.strictEqual(parseRegionParam('eun1'), 'EUN1');
    assert.strictEqual(parseRegionParam('EUW1'), 'EUW1');
    assert.strictEqual(parseRegionParam('invalid'), null);
    assert.strictEqual(parseRegionParam(''), null);
});

test('buildLiveOverlayUrl and buildLiveConfiguratorUrl build properly encoded URLs', () => {
    const overlayUrl = buildLiveOverlayUrl(
        'https://minonka.patrick115.eu/',
        { gameName: 'patrick 115', tagLine: 'Czech', region: 'EUN1' },
        { mode: 'profile', queue: 'both', style: 'neon', games: 5, showBorder: false }
    );

    assert.ok(
        overlayUrl.startsWith(
            'https://minonka.patrick115.eu/live/eun1/patrick%20115/Czech?'
        )
    );
    assert.ok(overlayUrl.includes('mode=profile'));
    assert.ok(overlayUrl.includes('queue=both'));
    assert.ok(overlayUrl.includes('style=neon'));
    assert.ok(overlayUrl.includes('games=5'));
    assert.ok(overlayUrl.includes('show_border=false'));

    const configUrl = buildLiveConfiguratorUrl(
        'https://minonka.patrick115.eu',
        { gameName: 'patrick115', tagLine: 'Czech', region: 'EUN1' },
        { mode: 'rank', style: 'clean' }
    );
    assert.ok(configUrl.startsWith('https://minonka.patrick115.eu/live?'));
    assert.ok(configUrl.includes('name=patrick115'));
    assert.ok(configUrl.includes('tag=Czech'));
    assert.ok(configUrl.includes('region=EUN1'));
    assert.ok(configUrl.includes('style=clean'));
});
