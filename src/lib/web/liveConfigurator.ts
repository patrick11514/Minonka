import { regions } from '$/lib/Riot/types';
import { LIVE_THEME_LIST, LiveOverlayOptions } from './liveOptions';

export interface LiveConfiguratorParams {
    name?: string;
    tag?: string;
    region?: string;
    options: LiveOverlayOptions;
}

const escapeAttr = (value: string): string =>
    value
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

export const renderLiveConfigurator = (params: LiveConfiguratorParams): string => {
    const { options } = params;
    const regionOptionsHtml = [
        `<option value="">Auto (Linked in Minonka)</option>`,
        ...regions.map(
            (r) =>
                `<option value="${r}"${params.region?.toUpperCase() === r ? ' selected' : ''}>${r}</option>`
        )
    ].join('\n');

    const themeOptionsHtml = LIVE_THEME_LIST.map(
        (t) =>
            `<option value="${t.id}"${options.style === t.id ? ' selected' : ''}>${escapeAttr(t.label)} — ${escapeAttr(t.description)}</option>`
    ).join('\n');

    return `<!DOCTYPE html>
<html lang="${options.lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Live Stream Overlay Configurator - Minonka</title>
<style>
:root { color-scheme: dark; }
* { box-sizing: border-box; }
body {
    margin: 0;
    padding: 32px 20px 64px;
    background-color: #121212;
    color: #e4e4e7;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}
.page {
    max-width: 1120px;
    margin: 0 auto;
}
header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 24px;
}
h1 {
    margin: 0;
    font-size: 1.75rem;
    color: #ffffff;
}
.subtitle {
    margin: 4px 0 0;
    color: #a1a1aa;
    font-size: 0.95rem;
}
.back-link {
    color: #a1a1aa;
    text-decoration: none;
    font-size: 0.9rem;
    border: 1px solid #27272a;
    padding: 8px 14px;
    border-radius: 8px;
}
.back-link:hover {
    color: #ffffff;
    border-color: #52525b;
}
.grid {
    display: grid;
    grid-template-columns: 380px 1fr;
    gap: 24px;
    align-items: start;
}
@media (max-width: 900px) {
    .grid { grid-template-columns: 1fr; }
}
.panel {
    background: #18181b;
    border: 1px solid #27272a;
    border-radius: 12px;
    padding: 20px;
}
.panel h2 {
    margin: 0 0 16px;
    font-size: 1rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #a1a1aa;
}
.field {
    margin-bottom: 14px;
}
.field-row {
    display: grid;
    grid-template-columns: 1fr 120px;
    gap: 10px;
}
label {
    display: block;
    font-size: 0.82rem;
    font-weight: 600;
    color: #d4d4d8;
    margin-bottom: 6px;
}
input[type="text"],
input[type="number"],
select {
    width: 100%;
    background: #09090b;
    border: 1px solid #3f3f46;
    color: #f4f4f5;
    border-radius: 8px;
    padding: 9px 11px;
    font-size: 0.9rem;
}
input[type="range"] {
    width: 100%;
    accent-color: #3b82f6;
}
.toggles {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 14px 0;
}
.toggle-item {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #09090b;
    border: 1px solid #27272a;
    border-radius: 8px;
    padding: 9px 10px;
    cursor: pointer;
    font-size: 0.85rem;
    margin: 0;
}
.toggle-item input {
    accent-color: #3b82f6;
}
.preview-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
    flex-wrap: wrap;
}
.bg-buttons {
    display: flex;
    gap: 6px;
}
.btn {
    background: #27272a;
    color: #f4f4f5;
    border: 1px solid #3f3f46;
    border-radius: 8px;
    padding: 8px 14px;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
}
.btn:hover {
    background: #3f3f46;
}
.btn-primary {
    background: #2563eb;
    border-color: #3b82f6;
    color: #ffffff;
}
.btn-primary:hover {
    background: #1d4ed8;
}
.btn.active {
    border-color: #3b82f6;
    background: rgba(59, 130, 246, 0.2);
}
.preview-stage {
    border: 1px solid #27272a;
    border-radius: 10px;
    min-height: 290px;
    overflow: hidden;
    position: relative;
    background-image:
        linear-gradient(45deg, #1f1f23 25%, transparent 25%),
        linear-gradient(-45deg, #1f1f23 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #1f1f23 75%),
        linear-gradient(-45deg, transparent 75%, #1f1f23 75%);
    background-size: 20px 20px;
    background-position: 0 0, 0 10px, 10px -10px, -10px 0;
    background-color: #141417;
}
.preview-stage.bg-dark {
    background: #09090b;
}
.preview-stage.bg-scene {
    background: radial-gradient(circle at 30% 30%, #1e3a5f, #0f172a 60%, #090d16);
}
.preview-frame {
    width: 100%;
    height: 310px;
    border: none;
    background: transparent;
}
.preview-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 290px;
    color: #71717a;
    font-size: 0.95rem;
    padding: 20px;
    text-align: center;
}
.url-box {
    margin-top: 16px;
    display: flex;
    gap: 8px;
}
.url-box input {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.82rem;
}
.tips {
    margin-top: 16px;
    padding-top: 14px;
    border-top: 1px solid #27272a;
    font-size: 0.85rem;
    color: #a1a1aa;
    line-height: 1.6;
}
.tips code {
    background: #09090b;
    padding: 2px 6px;
    border-radius: 4px;
    color: #e4e4e7;
}
</style>
</head>
<body>
<div class="page">
    <header>
        <div>
            <h1>Minonka Live Stream Overlay</h1>
            <p class="subtitle">Customize your live League of Legends stats overlay for OBS Browser Source.</p>
        </div>
        <a class="back-link" href="/">← Home</a>
    </header>

    <div class="grid">
        <div class="panel">
            <h2>Configuration</h2>

            <div class="field field-row">
                <div>
                    <label for="f-name">Riot Name</label>
                    <input id="f-name" type="text" placeholder="patrick115" value="${escapeAttr(params.name ?? '')}">
                </div>
                <div>
                    <label for="f-tag">Tag (without #)</label>
                    <input id="f-tag" type="text" placeholder="Czech" value="${escapeAttr(params.tag ?? '')}">
                </div>
            </div>

            <div class="field">
                <label for="f-region">Region</label>
                <select id="f-region">${regionOptionsHtml}</select>
            </div>

            <div class="field field-row">
                <div>
                    <label for="f-mode">Overlay Mode</label>
                    <select id="f-mode">
                        <option value="rank"${options.mode === 'rank' ? ' selected' : ''}>Live Rank</option>
                        <option value="profile"${options.mode === 'profile' ? ' selected' : ''}>Live Profile</option>
                    </select>
                </div>
                <div>
                    <label for="f-queue">Queue</label>
                    <select id="f-queue">
                        <option value="solo"${options.queue === 'solo' ? ' selected' : ''}>Solo/Duo</option>
                        <option value="flex"${options.queue === 'flex' ? ' selected' : ''}>Flex</option>
                        <option value="both"${options.queue === 'both' ? ' selected' : ''}>Both</option>
                    </select>
                </div>
            </div>

            <div class="field">
                <label for="f-style">Theme / Style</label>
                <select id="f-style">${themeOptionsHtml}</select>
            </div>

            <div class="toggles">
                <label class="toggle-item"><input id="f-show-rank" type="checkbox"${options.showRank ? ' checked' : ''}> Show Rank / Icon</label>
                <label class="toggle-item"><input id="f-show-wr" type="checkbox"${options.showWr ? ' checked' : ''}> Show Winrate</label>
                <label class="toggle-item"><input id="f-show-streaks" type="checkbox"${options.showStreaks ? ' checked' : ''}> Show Streaks</label>
                <label class="toggle-item"><input id="f-show-border" type="checkbox"${options.showBorder ? ' checked' : ''}> Show Card Border</label>
            </div>

            <div class="field">
                <label for="f-games">Last Played Games: <span id="v-games">${options.games}</span></label>
                <input id="f-games" type="range" min="0" max="10" step="1" value="${options.games}">
            </div>

            <div class="field field-row">
                <div>
                    <label for="f-refresh">Auto-Refresh (sec)</label>
                    <input id="f-refresh" type="number" min="30" max="300" value="${options.refresh}">
                </div>
                <div>
                    <label for="f-lang">Language</label>
                    <select id="f-lang">
                        <option value="en"${options.lang === 'en' ? ' selected' : ''}>English</option>
                        <option value="cs"${options.lang === 'cs' ? ' selected' : ''}>Čeština</option>
                    </select>
                </div>
            </div>

            <div class="field">
                <label for="f-scale">Scale: <span id="v-scale">${options.scale}x</span></label>
                <input id="f-scale" type="range" min="0.5" max="2" step="0.1" value="${options.scale}">
            </div>
        </div>

        <div class="panel">
            <div class="preview-toolbar">
                <h2 style="margin:0;">Live Preview</h2>
                <div class="bg-buttons">
                    <button type="button" class="btn active" data-bg="checker">Transparent</button>
                    <button type="button" class="btn" data-bg="dark">Dark</button>
                    <button type="button" class="btn" data-bg="scene">Game Scene</button>
                </div>
            </div>

            <div id="preview-stage" class="preview-stage">
                <div id="preview-placeholder" class="preview-placeholder">
                    Enter your Riot Name &amp; Tag on the left to preview your live stream overlay.
                </div>
                <iframe id="preview-frame" class="preview-frame" style="display:none;" title="Live Overlay Preview"></iframe>
            </div>

            <div class="url-box">
                <input id="out-url" type="text" readonly placeholder="OBS Browser Source URL will appear here...">
                <button id="btn-copy" type="button" class="btn btn-primary">Copy URL</button>
                <a id="btn-open" class="btn" href="#" target="_blank" rel="noopener noreferrer">Open</a>
            </div>

            <div class="tips">
                <strong>OBS Studio Setup:</strong> Add a <code>Browser</code> source, paste the URL above, set width/height (e.g. <code>600×280</code> for Profile or <code>420×130</code> for Rank), and leave Custom CSS empty — transparency is enabled automatically.
                You can also use the shorthand link <code>/live/YourName#YourTag</code> for linked accounts.
            </div>
        </div>
    </div>
</div>

<script>
(function () {
    const fName = document.getElementById('f-name');
    const fTag = document.getElementById('f-tag');
    const fRegion = document.getElementById('f-region');
    const fMode = document.getElementById('f-mode');
    const fQueue = document.getElementById('f-queue');
    const fStyle = document.getElementById('f-style');
    const fShowRank = document.getElementById('f-show-rank');
    const fShowWr = document.getElementById('f-show-wr');
    const fShowStreaks = document.getElementById('f-show-streaks');
    const fShowBorder = document.getElementById('f-show-border');
    const fGames = document.getElementById('f-games');
    const fRefresh = document.getElementById('f-refresh');
    const fLang = document.getElementById('f-lang');
    const fScale = document.getElementById('f-scale');

    const vGames = document.getElementById('v-games');
    const vScale = document.getElementById('v-scale');
    const outUrl = document.getElementById('out-url');
    const btnCopy = document.getElementById('btn-copy');
    const btnOpen = document.getElementById('btn-open');
    const previewFrame = document.getElementById('preview-frame');
    const previewPlaceholder = document.getElementById('preview-placeholder');
    const previewStage = document.getElementById('preview-stage');

    let debounceTimer = null;

    function buildRelativeUrl() {
        const name = fName.value.trim();
        const tag = fTag.value.trim().replace(/^#/, '');
        if (!name || !tag) return null;

        const region = fRegion.value.trim().toLowerCase();
        const path = region
            ? '/live/' + encodeURIComponent(region) + '/' + encodeURIComponent(name) + '/' + encodeURIComponent(tag)
            : '/live/' + encodeURIComponent(name) + '/' + encodeURIComponent(tag);

        const params = new URLSearchParams();
        params.set('mode', fMode.value);
        params.set('queue', fQueue.value);
        params.set('style', fStyle.value);
        params.set('show_rank', String(fShowRank.checked));
        params.set('show_wr', String(fShowWr.checked));
        params.set('show_streaks', String(fShowStreaks.checked));
        if (!fShowBorder.checked) params.set('show_border', 'false');
        if (Number(fGames.value) > 0 || fMode.value === 'profile') params.set('games', fGames.value);
        if (fLang.value !== 'en') params.set('lang', fLang.value);
        if (Number(fRefresh.value) !== 60) params.set('refresh', fRefresh.value);
        if (Number(fScale.value) !== 1) params.set('scale', fScale.value);

        return path + '?' + params.toString();
    }

    function updatePreview(immediate) {
        vGames.textContent = fGames.value;
        vScale.textContent = fScale.value + 'x';

        const rel = buildRelativeUrl();
        if (!rel) {
            outUrl.value = '';
            btnOpen.href = '#';
            previewFrame.style.display = 'none';
            previewPlaceholder.style.display = 'flex';
            return;
        }

        const fullUrl = window.location.origin + rel;
        outUrl.value = fullUrl;
        btnOpen.href = fullUrl;

        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () {
            previewPlaceholder.style.display = 'none';
            previewFrame.style.display = 'block';
            previewFrame.src = rel;
        }, immediate ? 0 : 250);
    }

    fMode.addEventListener('change', function () {
        if (fMode.value === 'profile' && Number(fGames.value) === 0) {
            fGames.value = '5';
        }
        updatePreview(true);
    });

    [fRegion, fQueue, fStyle, fShowRank, fShowWr, fShowStreaks, fShowBorder, fGames, fRefresh, fLang, fScale].forEach(function (input) {
        input.addEventListener('change', function () { updatePreview(true); });
        input.addEventListener('input', function () { updatePreview(false); });
    });

    [fName, fTag].forEach(function (input) {
        input.addEventListener('input', function () { updatePreview(false); });
    });

    btnCopy.addEventListener('click', async function () {
        if (!outUrl.value) return;
        try {
            await navigator.clipboard.writeText(outUrl.value);
            btnCopy.textContent = 'Copied!';
            setTimeout(function () { btnCopy.textContent = 'Copy URL'; }, 1500);
        } catch {
            outUrl.select();
            document.execCommand('copy');
        }
    });

    document.querySelectorAll('[data-bg]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            document.querySelectorAll('[data-bg]').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
            previewStage.className = 'preview-stage' + (btn.dataset.bg === 'dark' ? ' bg-dark' : btn.dataset.bg === 'scene' ? ' bg-scene' : '');
        });
    });

    updatePreview(true);
})();
</script>
</body>
</html>`;
};
