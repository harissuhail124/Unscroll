/**
 * Unscroll – PDF Documentation & Interaction Principles Report Generator
 * Usage: node docs/build-pdf.mjs  (or: npm run docs:pdf)
 * Requires: playwright (npm i -D playwright), Chromium (npx playwright install chromium)
 * Dev server must be running at http://localhost:3000
 */

import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { writeFileSync, existsSync, mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const APP_DOC_PDF      = join(__dirname, 'Unscroll_App_Documentation.pdf');
const NORMAN_DOC_PDF   = join(__dirname, 'Unscroll_Interaction_Principles_Report.pdf');
const BEFORE_DIR       = join(__dirname, 'screenshots', 'before');
const AFTER_DIR        = join(__dirname, 'screenshots', 'after');
const BASE_URL         = 'http://localhost:3000';

if (!existsSync(AFTER_DIR)) mkdirSync(AFTER_DIR, { recursive: true });

function localDateOffset(daysAgo) {
  const d = new Date(Date.now() - daysAgo * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Exact keys matching src/services/storage.ts STORAGE_KEYS
const DEMO_STORAGE = {
  unscroll_settings: JSON.stringify({
    faithFeatures: true,
    theme: 'light',
    calculationMethod: 'Karachi',
    asrMethod: 'Hanafi',
    city: 'Lahore',
    latitude: 31.5204,
    longitude: 74.3587,
    notificationsEnabled: false,
    campusCounselorContact: '',
    hasSeenFirstRun: true,
  }),
  unscroll_active_days: JSON.stringify([
    localDateOffset(0),
    localDateOffset(1),
    localDateOffset(2),
    localDateOffset(4),
    localDateOffset(5),
  ]),
  unscroll_checkins: JSON.stringify([
    { id: 'ci-1',  timestamp: Date.now() - 0   * 3600000, rating: 'Fine' },
    { id: 'ci-2',  timestamp: Date.now() - 5   * 3600000, rating: 'Drained' },
    { id: 'ci-3',  timestamp: Date.now() - 12  * 3600000, rating: 'Worse' },
    { id: 'ci-4',  timestamp: Date.now() - 24  * 3600000, rating: 'Fine' },
    { id: 'ci-5',  timestamp: Date.now() - 36  * 3600000, rating: 'Sleepy' },
    { id: 'ci-6',  timestamp: Date.now() - 48  * 3600000, rating: 'Drained' },
    { id: 'ci-7',  timestamp: Date.now() - 60  * 3600000, rating: 'Fine' },
    { id: 'ci-8',  timestamp: Date.now() - 72  * 3600000, rating: 'Worse' },
    { id: 'ci-9',  timestamp: Date.now() - 84  * 3600000, rating: 'Fine' },
    { id: 'ci-10', timestamp: Date.now() - 96  * 3600000, rating: 'Drained' },
    { id: 'ci-11', timestamp: Date.now() - 108 * 3600000, rating: 'Sleepy' },
    { id: 'ci-12', timestamp: Date.now() - 120 * 3600000, rating: 'Fine' },
    { id: 'ci-13', timestamp: Date.now() - 132 * 3600000, rating: 'Worse' },
    { id: 'ci-14', timestamp: Date.now() - 144 * 3600000, rating: 'Fine' },
  ]),
  unscroll_wins: JSON.stringify([
    { id: 'win-1', timestamp: Date.now(),                text: 'Finished my algorithms assignment' },
    { id: 'win-2', timestamp: Date.now() - 86400000,     text: 'Went for a 15-minute walk after Asr' },
    { id: 'win-3', timestamp: Date.now() - 2 * 86400000, text: 'Called home and spoke with family' },
  ]),
  unscroll_quest_states: JSON.stringify({
    [localDateOffset(0)]: ['quest-move'],
  }),
};

async function shot(page, dir, name) {
  const path = join(dir, `${name}.png`);
  await page.screenshot({ path, fullPage: false });
  console.log(`  screenshot: ${name}.png`);
  return path;
}

// ─── Capture AFTER Screenshots ───────────────────────────────────────────────
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  colorScheme: 'light',
  permissions: ['clipboard-read', 'clipboard-write'],
});
const page = await context.newPage();

await page.addInitScript((data) => {
  for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v);
}, DEMO_STORAGE);

console.log('Loading running Unscroll app…');
await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
await page.reload({ waitUntil: 'networkidle' });

console.log('Capturing AFTER screenshots at 390px…');

await page.goto(`${BASE_URL}/#pause`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const afterPause = await shot(page, AFTER_DIR, 'pause');

// Interactive Pause -> Tasbih with 11 taps to show circular progress ring feedback
await page.getByRole('button', { name: /Bored/i }).click();
await page.waitForTimeout(250);
await page.getByRole('button', { name: /^Tasbih$/i }).click();
await page.waitForTimeout(250);
const tasbihDial = page.locator('button.tasbih-dial');
for (let i = 0; i < 11; i++) await tasbihDial.click();
await page.waitForTimeout(250);
const afterPauseTasbih = await shot(page, AFTER_DIR, 'pause_tasbih');

await page.goto(`${BASE_URL}/#swap`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const afterSwap = await shot(page, AFTER_DIR, 'swap');

await page.goto(`${BASE_URL}/#reflect`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const afterReflect = await shot(page, AFTER_DIR, 'reflect');

// Interactive Reflect -> Drain Meter selection + scrolled view showing Fine checkmark & confirmation banner
await page.getByRole('button', { name: /Fine/i }).click();
await page.waitForTimeout(250);
await page.evaluate(() => window.scrollTo(0, 440));
await page.waitForTimeout(250);
const afterReflectDrain = await shot(page, AFTER_DIR, 'reflect_drain');

await page.goto(`${BASE_URL}/#reach`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
// Click first Copy button to show Copied! feedback & Check icon signifier
await page.getByRole('button', { name: /Copy/i }).first().click();
await page.waitForTimeout(300);
const afterReach = await shot(page, AFTER_DIR, 'reach');

await page.goto(`${BASE_URL}/#settings`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const afterSettings = await shot(page, AFTER_DIR, 'settings');

function imgUri(p) {
  return `file:///${p.replace(/\\/g, '/')}`;
}

function imgTag(path, alt, caption = '') {
  return `
    <figure class="screenshot-fig">
      <img src="${imgUri(path)}" alt="${alt}" class="app-screenshot" />
      ${caption ? `<figcaption>${caption}</figcaption>` : ''}
    </figure>`;
}

function comparePair(beforeName, afterPath, beforeLabel, afterLabel, caption) {
  const beforePath = join(BEFORE_DIR, `${beforeName}.png`);
  return `
    <div class="compare-card no-break">
      <div class="compare-grid">
        <figure class="compare-fig">
          <span class="badge-before">PREVIOUS STATE (PROOF)</span>
          <img src="${imgUri(beforePath)}" alt="${beforeLabel}" class="compare-img" />
          <figcaption>${beforeLabel}</figcaption>
        </figure>
        <figure class="compare-fig">
          <span class="badge-after">UPDATED (NORMAN APPLIED)</span>
          <img src="${imgUri(afterPath)}" alt="${afterLabel}" class="compare-img" />
          <figcaption>${afterLabel}</figcaption>
        </figure>
      </div>
      <p class="compare-caption">${caption}</p>
    </div>`;
}

// ─── Shared Styles & SVG Assets ───────────────────────────────────────────────
const sharedFontsAndVars = `
  @font-face {
    font-family: 'Plus Jakarta Sans';
    src: url('file:///e:/Design Thinking/node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff2') format('woff2');
    font-weight: 400; font-style: normal;
  }
  @font-face {
    font-family: 'Plus Jakarta Sans';
    src: url('file:///e:/Design Thinking/node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff2') format('woff2');
    font-weight: 600; font-style: normal;
  }
  @font-face {
    font-family: 'Plus Jakarta Sans';
    src: url('file:///e:/Design Thinking/node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff2') format('woff2');
    font-weight: 700; font-style: normal;
  }
  @font-face {
    font-family: 'Amiri';
    src: url('file:///e:/Design Thinking/node_modules/@fontsource/amiri/files/amiri-arabic-400-normal.woff2') format('woff2');
    font-weight: 400; font-style: normal;
  }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --emerald: #064e3b;
    --teal: #0f766e;
    --sand: #fbf9f5;
    --gold: #b45309;
    --blue: #1e40af;
    --text: #1c1917;
    --muted: #57534e;
    --border: #e7e5e4;
  }
  html { font-size: 10pt; }
  body { font-family: 'Plus Jakarta Sans', sans-serif; color: var(--text); background: white; line-height: 1.58; }
  .arabic { font-family: 'Amiri', serif; direction: rtl; text-align: right; font-size: 1.15em; line-height: 2; }
  .page-break { page-break-after: always; }
  .no-break { page-break-inside: avoid; }
  .cover {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    min-height: 100vh; background: var(--emerald); color: white; text-align: center;
    padding: 56px 48px; gap: 16px;
  }
  .cover h1 { font-size: 2.8em; font-weight: 700; letter-spacing: -0.8px; color: white; line-height: 1.15; }
  .cover .tagline { font-size: 1.05em; color: #a7f3d0; max-width: 520px; line-height: 1.5; }
  .cover .meta { margin-top: 28px; font-size: 0.92em; color: #d1fae5; line-height: 2; }
  .cover .meta strong { color: white; }
  .cover .disclaimer { margin-top: 40px; font-size: 0.78em; color: #6ee7b7; }
  .toc { padding: 40px 44px; }
  .toc h2 { font-size: 1.45em; color: var(--emerald); margin-bottom: 20px; border-bottom: 2px solid var(--emerald); padding-bottom: 8px; }
  .toc ol { counter-reset: toc; list-style: none; }
  .toc li { counter-increment: toc; display: flex; gap: 8px; padding: 6px 0; border-bottom: 1px dotted var(--border); font-size: 0.95em; }
  .toc li::before { content: counter(toc) "."; color: var(--teal); font-weight: 700; min-width: 24px; }
  .toc a { color: var(--text); text-decoration: none; }
  .section { padding: 28px 36px; }
  h2.section-title {
    font-size: 1.38em; font-weight: 700; color: var(--emerald);
    border-left: 5px solid var(--gold); padding-left: 12px; margin-bottom: 16px;
  }
  h3 { font-size: 1.06em; font-weight: 700; color: var(--teal); margin: 16px 0 8px; }
  h4 { font-size: 0.96em; font-weight: 700; color: var(--emerald); margin: 12px 0 6px; }
  p { margin-bottom: 10px; }
  ul, ol { padding-left: 20px; margin-bottom: 10px; }
  li { margin-bottom: 4px; }
  strong { color: var(--emerald); }
  code { font-family: Consolas, monospace; font-size: 0.88em; background: #f5f5f4; padding: 1px 4px; border-radius: 4px; }
  .callout {
    background: #f0fdf4; border-left: 4px solid var(--teal);
    padding: 12px 16px; border-radius: 6px; margin: 14px 0; font-size: 0.9em;
  }
  .callout.warning { background: #fffbeb; border-color: var(--gold); }
  .callout.blue { background: #eff6ff; border-color: var(--blue); }
  table { width: 100%; border-collapse: collapse; font-size: 0.8em; margin: 14px 0; page-break-inside: auto; }
  thead { background: var(--emerald); color: white; }
  thead th { padding: 8px 9px; text-align: left; font-weight: 600; }
  tbody tr:nth-child(even) { background: #f7f7f5; }
  td, th { padding: 7px 9px; border: 1px solid var(--border); vertical-align: top; }
  tr { page-break-inside: avoid; }
  .screenshot-row { display: flex; gap: 14px; justify-content: center; margin: 16px 0; flex-wrap: wrap; }
  .screenshot-fig { display: flex; flex-direction: column; align-items: center; gap: 6px; page-break-inside: avoid; }
  .app-screenshot { width: 175px; border-radius: 14px; border: 1px solid var(--border); box-shadow: 0 3px 12px rgba(0,0,0,0.1); }
  figcaption { font-size: 0.74em; color: var(--muted); text-align: center; max-width: 195px; }
  .compare-card {
    border: 1px solid var(--border); border-radius: 10px; background: #fafaf9;
    padding: 14px; margin: 14px 0;
  }
  .compare-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  .compare-fig { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .compare-img { width: 195px; border-radius: 14px; border: 1px solid #d6d3d1; box-shadow: 0 3px 10px rgba(0,0,0,0.1); }
  .badge-before {
    font-size: 0.68em; font-weight: 700; letter-spacing: 0.04em;
    background: #fef3c7; color: #92400e; border: 1px solid #fcd34d;
    padding: 2px 8px; border-radius: 999px;
  }
  .badge-after {
    font-size: 0.68em; font-weight: 700; letter-spacing: 0.04em;
    background: #d1fae5; color: #065f46; border: 1px solid #6ee7b7;
    padding: 2px 8px; border-radius: 999px;
  }
  .compare-caption { font-size: 0.84em; color: var(--text); margin-top: 10px; margin-bottom: 0; border-top: 1px solid var(--border); padding-top: 8px; }
  .diagram-wrap { display: flex; justify-content: center; margin: 18px 0; overflow: hidden; }
  .diagram-wrap svg { max-width: 100%; }
  .strong-badge  { background: #d1fae5; color: #065f46; padding: 2px 7px; border-radius: 999px; font-size: 0.8em; font-weight: 600; }
  .partial-badge { background: #fef3c7; color: #92400e; padding: 2px 7px; border-radius: 999px; font-size: 0.8em; font-weight: 600; }
  .none-badge    { background: #fee2e2; color: #991b1b; padding: 2px 7px; border-radius: 999px; font-size: 0.8em; font-weight: 600; }
  .chip-row { display: flex; flex-wrap: wrap; gap: 7px; margin: 10px 0; }
  .chip { background: #ecfdf5; color: var(--emerald); border: 1px solid #a7f3d0; border-radius: 999px; padding: 3px 11px; font-size: 0.8em; font-weight: 600; }
  .divider { border: none; border-top: 1px solid var(--border); margin: 22px 0; }
  .footer-note { font-size: 0.78em; color: var(--muted); border-top: 1px solid var(--border); padding-top: 10px; margin-top: 16px; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
`;

const starSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="64" height="64" style="opacity:0.35;">
  <g transform="translate(40,40)">
    <polygon points="0,-36 8,-8 36,0 8,8 0,36 -8,8 -36,0 -8,-8" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
    <polygon points="0,-36 8,-8 36,0 8,8 0,36 -8,8 -36,0 -8,-8" fill="none" stroke="#fbbf24" stroke-width="2.5" transform="rotate(45)"/>
    <circle r="6" fill="#fbbf24" opacity="0.6"/>
  </g>
</svg>`;

const normanDiagramSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 190" width="740" height="176" font-family="Plus Jakarta Sans, sans-serif" font-size="11.5">
  <rect x="6"   y="18" width="242" height="150" rx="10" fill="#ecfdf5" stroke="#064e3b" stroke-width="1.5"/>
  <text x="127" y="42" text-anchor="middle" fill="#064e3b" font-weight="700" font-size="13">Gulf of Execution</text>
  <text x="127" y="61" text-anchor="middle" fill="#374151" font-size="10.5">"How do I use this?"</text>
  <text x="20"  y="86" fill="#064e3b" font-weight="600" font-size="10.5">1. Discoverability (Header, Tabs, Moods)</text>
  <text x="20"  y="106" fill="#064e3b" font-weight="600" font-size="10.5">2. Affordances (Dial, Switch, Buttons)</text>
  <text x="20"  y="126" fill="#064e3b" font-weight="600" font-size="10.5">3. Signifiers (Icons, Step Pills, Labels)</text>
  <text x="20"  y="146" fill="#064e3b" font-weight="600" font-size="10.5">4. Constraints (Disabled, Escape, Confirm)</text>

  <rect x="295" y="45" width="210" height="95" rx="10" fill="#064e3b"/>
  <text x="400" y="78" text-anchor="middle" fill="white" font-weight="700" font-size="14">Unscroll App</text>
  <text x="400" y="98" text-anchor="middle" fill="#a7f3d0" font-size="11">Conceptual Model:</text>
  <text x="400" y="116" text-anchor="middle" fill="#d1fae5" font-size="11">Pause -> Swap -> Reflect -> Reach</text>

  <rect x="552" y="18" width="242" height="150" rx="10" fill="#eff6ff" stroke="#1e40af" stroke-width="1.5"/>
  <text x="673" y="42" text-anchor="middle" fill="#1e40af" font-weight="700" font-size="13">Gulf of Evaluation</text>
  <text x="673" y="61" text-anchor="middle" fill="#374151" font-size="10.5">"What just happened?"</text>
  <text x="566" y="88" fill="#1e40af" font-weight="600" font-size="10.5">5. Feedback (Progress Ring, Copied!,</text>
  <text x="580" y="104" fill="#1e40af" font-size="10">Live Status Banners, Active States)</text>
  <text x="566" y="128" fill="#1e40af" font-weight="600" font-size="10.5">6. Mapping (Tab Order, Chart Colors,</text>
  <text x="580" y="144" fill="#1e40af" font-size="10">7-Day Left-to-Right Grid)</text>

  <line x1="248" y1="92" x2="293" y2="92" stroke="#064e3b" stroke-width="2" marker-end="url(#na)"/>
  <line x1="505" y1="92" x2="550" y2="92" stroke="#1e40af" stroke-width="2" marker-end="url(#na2)"/>
  <defs>
    <marker id="na" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#064e3b"/></marker>
    <marker id="na2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#1e40af"/></marker>
  </defs>
</svg>`;

// ═══════════════════════════════════════════════════════════════════════════════
// DOCUMENT 1: Don Norman's Interaction Principles, Affordances & Signifiers PDF
// ═══════════════════════════════════════════════════════════════════════════════
const normanHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>Unscroll — Don Norman Interaction Principles, Affordances &amp; Signifiers</title>
<meta name="author" content="Design Thinking team"/>
<style>${sharedFontsAndVars}</style>
</head>
<body>

<div class="cover page-break">
  <div>${starSvg}</div>
  <h1>Don Norman's Principles of Interaction in Unscroll</h1>
  <p class="tagline">Application of Fundamental Interaction Principles, Affordances, and Signifiers — with Previous-Step Mapping and Before/After Screenshot Proof</p>
  <div class="meta">
    <div><strong>Project</strong> — Unscroll (Digital Well-Being &amp; Mental Health PWA)</div>
    <div><strong>Course</strong> — Design Thinking Midterm | Fall 2026</div>
    <div><strong>Team</strong> — [Team member names]</div>
    <div><strong>Date</strong> — 10 November 2026</div>
  </div>
  <p class="disclaimer">Unscroll is not a counselor or a medical service.</p>
</div>

<div class="toc page-break">
  <h2>Contents</h2>
  <ol>
    <li><a href="#overview">Introduction &amp; Theoretical Framework</a></li>
    <li><a href="#mapping-prev">Mapping Principles to Previous Build Steps</a></li>
    <li><a href="#principles">Don Norman's 7 Principles Applied to Unscroll</a></li>
    <li><a href="#affordances-signifiers">Affordances &amp; Signifiers — Exact Component Locations</a></li>
    <li><a href="#proof">Visual Proof: Before vs. After Screenshots (390 px Mobile)</a></li>
    <li><a href="#verification">Build &amp; Automated Verification</a></li>
  </ol>
</div>

<div class="section" id="overview">
  <h2 class="section-title">1. Introduction &amp; Theoretical Framework</h2>
  <p>This report documents how Don Norman's fundamental principles of interaction (from <em>The Design of Everyday Things</em>) — specifically <strong>Discoverability, Feedback, Conceptual Model, Affordances, Signifiers, Mappings, and Constraints</strong> — were systematically audited against the previous build of the <strong>Unscroll</strong> web application and strengthened directly in the production React + TypeScript codebase.</p>
  <p>Every change described here bridges either the <strong>Gulf of Execution</strong> (helping students immediately understand what actions are available and how to perform them without cognitive friction) or the <strong>Gulf of Evaluation</strong> (providing clear, non-shaming visual and ARIA feedback on what state changed).</p>
  <div class="diagram-wrap no-break">${normanDiagramSvg}</div>
  <div class="callout">
    <strong>Design constraint preserved:</strong> All interaction upgrades strictly preserved Unscroll's safety-by-design rules: zero emojis, zero shaming language, zero third-party network calls, 100% local persistence, and <code>prefers-reduced-motion</code> compliance. Icons were introduced exclusively from the locally bundled <code>lucide-react</code> SVG library paired with clear text labels.
  </div>
</div>

<div class="section" id="mapping-prev">
  <h2 class="section-title">2. Mapping Principles to Previous Build Steps</h2>
  <p>During our milestone-by-milestone build of Unscroll, several features worked functionally in the previous step, yet visual inspection at a 390 px mobile viewport revealed gaps where affordances, signifiers, mappings, or constraints could be strengthened. The table below traces each <strong>previous build step / screen</strong> to the exact Norman principle applied now:</p>

  <table>
    <thead>
      <tr>
        <th style="width:16%;">Previous Step / Screen</th>
        <th style="width:24%;">Previous Implementation Observed</th>
        <th style="width:18%;">Norman Principle(s) Applied</th>
        <th style="width:42%;">Upgrade Applied in Current Codebase</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>App Shell &amp; Tab Bar</strong><br/>(Milestone 1 &amp; 2)</td>
        <td>Bottom tabs had text only (<code>Pause, Swap, Reflect, Reach</code>); header buttons were plain flat pills; opening Settings kept the previous bottom tab highlighted active.</td>
        <td><strong>Discoverability</strong>,<br/><strong>Signifiers</strong>,<br/><strong>Feedback</strong></td>
        <td>Added bundled <code>lucide-react</code> icons (<code>PauseCircle</code>, <code>Repeat</code>, <code>BookOpen</code>, <code>Users</code>, <code>LifeBuoy</code>, <code>Settings</code>) beside labels in <code>Header.tsx</code> and <code>Navigation.tsx</code>; cleared tab active highlight when <code>isSettingsOpen</code> is true and highlighted Settings button instead.</td>
      </tr>
      <tr>
        <td><strong>Pause — Mood Prompt &amp; Breath/Tasbih</strong><br/>(Milestone 3)</td>
        <td>Mood buttons had no forward arrow cue and no step indicator; Tasbih Arabic text aligned right instead of centered over the dial; tap circle had no progress ring; Wind-Down task used a non-interactive <code>readOnly</code> checkbox.</td>
        <td><strong>Conceptual Model</strong>,<br/><strong>Mapping</strong>,<br/><strong>Affordances</strong>,<br/><strong>Feedback</strong></td>
        <td>Added <code>Step 1 of 2</code> / <code>Step 2 of 2</code> pills and <code>ChevronRight</code> directional signifiers in <code>PauseView.tsx</code>; centered Arabic script over the dial and added an SVG circular progress ring + scale feedback (<code>.tasbih-dial</code>) in <code>TasbihCounter.tsx</code>; replaced the dead <code>readOnly</code> checkbox in <code>WindDownChecklist.tsx</code> with a status badge + <code>Pencil</code> edit button.</td>
      </tr>
      <tr>
        <td><strong>Swap — Mood Filter &amp; Deck</strong><br/>(Milestone 4)</td>
        <td>Mood pills used horizontal scroll (<code>overflowX: 'auto'</code>), clipping the 5th mood (<em>Just habit</em>) off-screen with no scroll signifier; action buttons lacked icons.</td>
        <td><strong>Discoverability</strong>,<br/><strong>Signifiers</strong>,<br/><strong>Feedback</strong></td>
        <td>Wrapped mood pills (<code>flexWrap: 'wrap'</code>) in <code>SwapDeck.tsx</code> so all 5 moods are visible immediately at 390 px; added <code>aria-pressed</code>, <code>Check</code> / <code>RefreshCw</code> icons, and <code>role="status"</code> live confirmation.</td>
      </tr>
      <tr>
        <td><strong>Reflect — Drain Meter &amp; Wins List</strong><br/>(Milestone 5)</td>
        <td>Drain buttons gave a 3 s text toast without an icon/selected checkmark; <em>My Wins / Shukr</em> <code>Add</code> button remained clickable even when input was empty; <code>Delete</code> was plain text.</td>
        <td><strong>Constraints</strong>,<br/><strong>Feedback</strong>,<br/><strong>Signifiers</strong></td>
        <td>Added <code>Check</code> signifier &amp; <code>aria-pressed</code> to selected Drain ratings in <code>DrainMeter.tsx</code>; added <code>disabled={!textInput.trim()}</code> constraint + <code>.btn:disabled</code> CSS + <code>Plus</code>/<code>Trash2</code> icons in <code>WinsList.tsx</code>.</td>
      </tr>
      <tr>
        <td><strong>Reach — Templates &amp; Help Hub Modal</strong><br/>(Milestone 6)</td>
        <td><code>Copy</code> button lacked clipboard icon signifier; <code>HelpHubModal</code> had no <code>Escape</code> key or backdrop click dismissal and its close button was flat text.</td>
        <td><strong>Constraints</strong>,<br/><strong>Mapping</strong>,<br/><strong>Signifiers</strong></td>
        <td>Added <code>Copy</code> / <code>Check</code> icons + <code>aria-live="polite"</code> feedback in <code>TemplateCards.tsx</code>; added <code>Escape</code> key listener, backdrop-click close, and bordered <code>X Close</code> button in <code>HelpHubModal.tsx</code>.</td>
      </tr>
      <tr>
        <td><strong>Settings — Faith Toggle &amp; Navigation</strong><br/>(Milestone 7)</td>
        <td><em>Faith features</em> used a raw square HTML <code>&lt;input type="checkbox"&gt;</code> rather than a switch control; <code>Done</code> was flat unbordered text.</td>
        <td><strong>Affordances</strong>,<br/><strong>Signifiers</strong></td>
        <td>Replaced raw checkbox with an accessible sliding toggle switch (<code>role="switch"</code>, <code>aria-checked</code>, <code>.toggle-switch</code> in <code>index.css</code> &amp; <code>SettingsView.tsx</code>); upgraded <code>Done</code> to a bordered <code>ArrowLeft</code> secondary button.</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="section page-break" id="principles">
  <h2 class="section-title">3. Don Norman's 7 Principles Applied to Unscroll</h2>

  <h3>3.1 Discoverability</h3>
  <p>Users must be able to determine all possible actions and current state without guessing. In <code>SwapDeck.tsx</code>, wrapping the 5 mood pills instead of hiding the 5th pill inside an un-signified horizontal scroll tray ensures every mood (<code>Bored, Stressed, Lonely, Missing out, Just habit</code>) is immediately visible at 390 px. Persistent header pills (<code>Help Hub</code> and <code>Settings</code>) and labeled tab icons make global actions discoverable from every screen.</p>

  <h3>3.2 Feedback</h3>
  <p>Every user action returns immediate, proportional feedback. Examples in the updated build: tapping the Tasbih dial triggers a tactile press scale (<code>.tasbih-dial:active</code>), optional mobile vibration, and advances the SVG progress ring around the 176 px circle; tapping <code>Copy</code> flips the button style to primary emerald with a <code>Check</code> icon and <code>"Copied!"</code> status; tapping a Drain Meter rating highlights the border, shows a checkmark, and announces the recorded mood in a <code>role="status"</code> live region.</p>

  <h3>3.3 Conceptual Model</h3>
  <p>Unscroll projects a consistent 4-stage well-being mental model: <strong>Pause</strong> (interrupt urge) &rarr; <strong>Swap</strong> (replace with 5-minute action) &rarr; <strong>Reflect</strong> (notice post-scroll mood &amp; wins) &rarr; <strong>Reach</strong> (human connection &amp; Help Hub). Inside Pause, explicit <code>Step 1 of 2</code> and <code>Step 2 of 2</code> pills clarify the two-stage habit-interrupter sequence, followed by the post-pause decision card.</p>

  <h3>3.4 Affordances</h3>
  <p>Digital controls communicate how they can be manipulated through size, elevation, and form. All interactive targets obey a minimum <code>44px</code> touch target height in <code>src/index.css</code> (<code>touch-action: manipulation</code>), secondary buttons carry crisp borders and subtle elevation (<code>--shadow-sm</code>), the Tasbih counter uses a large 176 px circular dial inviting thumb taps, and the Faith toggle uses a pill-shaped sliding track affordance.</p>

  <h3>3.5 Signifiers</h3>
  <p>Where affordances are possible actions, signifiers communicate <em>where</em> and <em>what</em> to do. Unscroll uses paired icons + text labels (<code>ChevronRight</code> on mood rows indicating navigation forward, <code>Copy</code>/<code>Check</code> on templates, <code>Pencil</code> on wind-down task edit, <code>ArrowLeft</code> on Settings exit, <code>X</code> on modal close), uppercase section kickers, and gold-bordered <em>Today</em> pills on the 7-day tracker.</p>

  <h3>3.6 Mappings</h3>
  <p>Controls spatially and logically match their effects: bottom tabs flow left-to-right in chronological habit order (<code>Pause &rarr; Swap &rarr; Reflect &rarr; Reach</code>); the 7-day active tracker reads left-to-right ending on Today; the 2&times;2 Drain Meter colors (emerald, gold, indigo, rose) match the stacked bar chart and chronological dots directly below; the Tasbih Arabic phrase is centered directly above its transliteration and circular counter; and the <code>Breath | Tasbih</code> switch sits directly above the active tool.</p>

  <h3>3.7 Constraints</h3>
  <p>Constraints prevent user errors and protect safety: (1) <em>Logical constraints</em> disable the Wins <code>Add</code> button and Wind-Down <code>Save Task</code> button when text is empty (<code>disabled={!textInput.trim()}</code>), and disable answered quiz options in <code>DeenQuiz.tsx</code>; (2) <em>Safety constraints</em> enforce a two-step confirmation before deleting all local data in <code>SettingsView.tsx</code>, and enforce <code>Escape</code>/backdrop dismissal on <code>HelpHubModal.tsx</code>; (3) <em>Sensory constraints</em> stop breathing animations when <code>prefers-reduced-motion: reduce</code> is active.</p>
</div>

<div class="section page-break" id="affordances-signifiers">
  <h2 class="section-title">4. Affordances &amp; Signifiers — Exact Component Locations</h2>
  <p>The table below catalogs every key Affordance and Signifier implemented across Unscroll, naming the exact screen and source file where it resides:</p>

  <table>
    <thead>
      <tr>
        <th style="width:18%;">Screen / Area</th>
        <th style="width:22%;">Source File</th>
        <th style="width:30%;">Affordance (Possible Action)</th>
        <th style="width:30%;">Signifier (Perceptible Cue)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Top Header</td>
        <td><code>components/common/Header.tsx</code></td>
        <td>Open Help Hub modal; open/highlight Settings view</td>
        <td><code>LifeBuoy</code> icon + teal pill border; <code>Settings</code> cog icon + active emerald fill when open</td>
      </tr>
      <tr>
        <td>Bottom Tab Bar</td>
        <td><code>components/common/Navigation.tsx</code></td>
        <td>Switch among the 4 core tabs</td>
        <td><code>PauseCircle</code>, <code>Repeat</code>, <code>BookOpen</code>, <code>Users</code> icons + labels + bottom emerald indicator bar (cleared in Settings)</td>
      </tr>
      <tr>
        <td>Pause Mood Prompt</td>
        <td><code>components/pause/PauseView.tsx</code></td>
        <td>Select emotional pull to begin 30 s pause</td>
        <td><code>Step 1 of 2</code> badge + bordered full-width cards with right-aligned <code>ChevronRight</code> arrows</td>
      </tr>
      <tr>
        <td>Tasbih Dial</td>
        <td><code>components/pause/TasbihCounter.tsx</code></td>
        <td>Tap anywhere on 176 px circle to count dhikr (0–33)</td>
        <td>SVG circular progress ring, scale press animation, centered Arabic text, and <code>"of 33 • Tap anywhere"</code> label</td>
      </tr>
      <tr>
        <td>Night Wind-Down</td>
        <td><code>components/pause/WindDownChecklist.tsx</code></td>
        <td>Toggle sleep prep items; edit tomorrow's task</td>
        <td>Native checkboxes on toggle rows; dashed/emerald status square + <code>Pencil</code> Edit button on task row (replacing readOnly checkbox)</td>
      </tr>
      <tr>
        <td>Swap Deck</td>
        <td><code>components/swap/SwapDeck.tsx</code></td>
        <td>Switch mood filter; mark idea complete; cycle next idea</td>
        <td>Wrapped mood pills with <code>aria-pressed</code>; <code>Check</code> icon on <em>I did this!</em>; <code>RefreshCw</code> icon on <em>Another idea</em></td>
      </tr>
      <tr>
        <td>Drain Meter &amp; Wins</td>
        <td><code>DrainMeter.tsx</code>, <code>WinsList.tsx</code></td>
        <td>Record 1-tap mood rating; add or delete private win</td>
        <td>Colored rating cards with <code>Check</code> badge; disabled opacity when input empty + <code>Plus</code> / <code>Trash2</code> icons</td>
      </tr>
      <tr>
        <td>Reach Templates</td>
        <td><code>components/reach/TemplateCards.tsx</code></td>
        <td>Copy pre-written outreach SMS/WhatsApp message</td>
        <td><code>Copy</code> icon flipping to emerald primary fill + <code>Check</code> icon + <code>"Copied!"</code> text</td>
      </tr>
      <tr>
        <td>Help Hub Modal</td>
        <td><code>components/common/HelpHubModal.tsx</code></td>
        <td>Save counselor room/name; close modal via button, backdrop, or Escape</td>
        <td>Bordered <code>X Close</code> button, <code>[Add campus counselor contact]</code> placeholder, <code>Check</code> saved badge</td>
      </tr>
      <tr>
        <td>Settings View</td>
        <td><code>components/settings/SettingsView.tsx</code></td>
        <td>Toggle Faith features ON/OFF; return to previous tab</td>
        <td>Sliding pill <code>role="switch"</code> track &amp; thumb (replacing bare checkbox); bordered <code>ArrowLeft Done</code> button</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="section page-break" id="proof">
  <h2 class="section-title">5. Visual Proof: Before vs. After Screenshots (390 px Mobile)</h2>
  <p>All screenshots below were captured automatically via Playwright Chromium at a <strong>390 &times; 844 px</strong> mobile viewport in light mode using identical demo state in <code>localStorage</code>. Left images prove the unmodified previous build; right images prove the updated build after applying Don Norman's principles, affordances, and signifiers.</p>

  ${comparePair(
    'pause',
    afterPause,
    'Before: No step pill, no forward chevron signifiers, text-only nav',
    'After: Step 1 of 2 badge, ChevronRight signifiers, labeled icons in header & nav',
    '<strong>Pause Tab (Discoverability, Conceptual Model &amp; Signifiers):</strong> Added <code>Step 1 of 2</code> badge and directional <code>ChevronRight</code> icons on each mood choice, plus <code>LifeBuoy</code>/<code>Settings</code> header icons and bottom tab icons.'
  )}

  ${comparePair(
    'pause_tasbih',
    afterPauseTasbih,
    'Before: Arabic right-aligned away from center; static circle border',
    'After: Centered Arabic mapping, Step 2 of 2 pill, live SVG progress ring (11/33)',
    '<strong>Pause &rarr; Tasbih Counter (Mapping, Affordances &amp; Feedback):</strong> Fixed the right-aligned Arabic misalignment spotted in the previous screenshot, added a <code>Step 2 of 2</code> badge, and wrapped the tap target in an SVG progress ring giving continuous visual feedback.'
  )}
</div>

<div class="section page-break">
  ${comparePair(
    'swap',
    afterSwap,
    'Before: 5th mood ("Just habit") clipped off-screen; plain action buttons',
    'After: All 5 mood pills wrapped & discoverable; Check & RefreshCw signifiers',
    '<strong>Swap Tab (Discoverability &amp; Signifiers):</strong> Replaced clipped horizontal pill overflow with wrapped pills so all 5 moods are immediately discoverable on 390 px screens, and added <code>Check</code> / <code>RefreshCw</code> icons to actions.'
  )}

  ${comparePair(
    'reflect_drain',
    afterReflectDrain,
    'Before: Static rating card state; Add button active even when empty',
    'After: Checkmark feedback + status banner; disabled constraint on empty Add button',
    '<strong>Reflect Tab (Constraints, Feedback &amp; Signifiers):</strong> Selected rating card displays a checkmark and live status announcement; the Wins/Shukr <code>Add</code> button enforces an empty-input constraint (<code>disabled</code> styling) and uses <code>Plus</code>/<code>Trash2</code> signifiers.'
  )}
</div>

<div class="section">
  ${comparePair(
    'reach',
    afterReach,
    'Before: Plain Copy buttons without copy icon or active confirmation state',
    'After: Copy/Check icons + Copied! primary feedback state on template card',
    '<strong>Reach Tab (Feedback &amp; Signifiers):</strong> Added <code>Copy</code> icons that transition to an emerald primary button with a <code>Check</code> icon and <code>"Copied!"</code> confirmation when tapped.'
  )}

  ${comparePair(
    'settings',
    afterSettings,
    'Before: Raw square checkbox; flat "Done" text; false active tab ("Reach") on nav',
    'After: Accessible sliding toggle switch; bordered Done button; Settings active pill, no false tab highlight',
    '<strong>Settings View (Affordances, Signifiers &amp; System Status Feedback):</strong> Replaced the bare checkbox with a tactile sliding toggle switch (<code>role="switch"</code>), upgraded <code>Done</code> to a bordered <code>ArrowLeft</code> button, highlighted <code>Settings</code> in the header, and cleared the false bottom-tab highlight.'
  )}
</div>

<div class="section" id="verification">
  <h2 class="section-title">6. Build &amp; Automated Verification</h2>
  <p>After applying all UI interaction, affordance, and signifier enhancements, the full test suite and production PWA build were executed and verified:</p>
  <ul>
    <li><strong>Unit Tests (<code>npm test</code>):</strong> 3 test files (<code>checkin.test.ts</code>, <code>streak.test.ts</code>, <code>prayerTimes.test.ts</code>) — <strong>11 of 11 tests passed</strong>.</li>
    <li><strong>TypeScript &amp; Vite Production Build (<code>npm run build</code>):</strong> Passed with zero TypeScript errors; generated PWA service worker precaching 32 entries.</li>
    <li><strong>Visual Mobile Verification:</strong> All Before/After screenshots captured via headless Chromium at 390 &times; 844 px and embedded above.</li>
  </ul>
  <div class="footer-note">
    Generated via Playwright Chromium (<code>npm run docs:pdf</code>) &nbsp;|&nbsp; Unscroll v1.0.0 &nbsp;|&nbsp; Unscroll is not a counselor or a medical service.
  </div>
</div>

</body>
</html>`;

// ═══════════════════════════════════════════════════════════════════════════════
// DOCUMENT 2: Full Unscroll App Documentation PDF (Updated with After Shots)
// ═══════════════════════════════════════════════════════════════════════════════
const featureRows = [
  ['"Before you scroll" Mood Prompt','Pause','Habitual, unconscious phone unlock','76% reported losing track of time scrolling','Zero tracking; never transmitted'],
  ['30-Second Breathing Circle (CSS)','Pause','Stress, elevated heart rate, exam anxiety','82% feel worse after social media','Respects prefers-reduced-motion'],
  ['33-Count Tasbih & "Say Bismillah"','Pause','Spiritual void, agitation','Students requested faith-based purposeful pauses','Optional toggle in Settings'],
  ['"I\'ll scroll anyway" Compassionate Response','Pause','Shame & guilt loops','Punitive apps caused binge-scrolling backlash','Zero shaming or red warnings'],
  ['Night Wind-Down Checklist','Pause','Revenge bedtime procrastination','71% use phone 4+ hours daily, often late at night','Forgiving; local date reset'],
  ['Mood-Based Swap Deck (5-min ideas)','Swap','No low-friction alternatives to scrolling','Students cited "nothing else quick to do"','Ideas need <5 min, low effort'],
  ['Daily Purposeful Quests (Move, Learn, Talk)','Swap','Inaction, isolation, stagnation','35% felt lonely or low; students asked for small challenges','3 quests; no penalisation'],
  ['Forgiving 7-Day Active Days Tracker','Swap','Streak anxiety, all-or-nothing mindset','Conventional streaks cause guilt and app abandonment','Progress never drops to 0'],
  ['Drain Meter (Fine, Drained, Sleepy, Worse)','Reflect','Lack of post-session self-awareness','82% feel worse after social media yet repeat the loop','1-tap private; no external judgment'],
  ['14-Checkin Proportional Bar Chart','Reflect','Inability to spot emotional patterns','76% lose track of cumulative fatigue','Local summary; no rankings'],
  ['Reality Check Reminders (Social Comparison)','Reflect','FOMO, toxic comparison','35% felt low after seeing peers\' posts','Grounding text cards'],
  ['My Wins / Shukr Gratitude List','Reflect','Negative bias, low self-esteem','Students felt guilt over "wasting days"','Private on-device diary'],
  ['Reach Out Copy-to-Clipboard Templates','Reach','Loneliness, social friction','35% lonely yet struggled to initiate contact','Pre-drafted low-pressure texts'],
  ['Weekly Offline Challenge','Reach','Disconnection from campus community','Students wanted real-world interaction without monitoring','One checkable card; no proof needed'],
  ['Help Hub & Campus Counselor Field','Reach / Global','Acute distress, severe isolation','Only 6% would actively seek counselor due to stigma','100% on-device; non-medical disclaimer'],
  ['On-Device Karachi Prayer Calculations','Faith / Global','Losing track of prayer times','Students asked for Deen anchors to structure their day','Zero GPS coordinates leave device'],
];

const svgOverviewDiagram = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 155" width="740" height="150" font-family="Plus Jakarta Sans, sans-serif" font-size="13">
  <rect x="10"  y="35" width="140" height="80" rx="10" fill="#064e3b" />
  <rect x="210" y="35" width="140" height="80" rx="10" fill="#0f766e" />
  <rect x="410" y="35" width="140" height="80" rx="10" fill="#b45309" />
  <rect x="610" y="35" width="140" height="80" rx="10" fill="#1e40af" />
  <text x="80"  y="73"  text-anchor="middle" fill="white" font-weight="700" font-size="16">Pause</text>
  <text x="80"  y="93"  text-anchor="middle" fill="#a7f3d0" font-size="11">Break habit loop</text>
  <text x="280" y="73"  text-anchor="middle" fill="white" font-weight="700" font-size="16">Swap</text>
  <text x="280" y="93"  text-anchor="middle" fill="#99f6e4" font-size="11">Purposeful replace</text>
  <text x="480" y="73"  text-anchor="middle" fill="white" font-weight="700" font-size="16">Reflect</text>
  <text x="480" y="93"  text-anchor="middle" fill="#fde68a" font-size="11">Self-awareness</text>
  <text x="680" y="73"  text-anchor="middle" fill="white" font-weight="700" font-size="16">Reach</text>
  <text x="680" y="93"  text-anchor="middle" fill="#bfdbfe" font-size="11">Real connection</text>
  <line x1="150" y1="75" x2="206" y2="75" stroke="#6b7280" stroke-width="2" marker-end="url(#arr)"/>
  <line x1="350" y1="75" x2="406" y2="75" stroke="#6b7280" stroke-width="2" marker-end="url(#arr)"/>
  <line x1="550" y1="75" x2="606" y2="75" stroke="#6b7280" stroke-width="2" marker-end="url(#arr)"/>
  <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#6b7280"/></marker></defs>
  <text x="80" y="138" text-anchor="middle" fill="#6b7280" font-size="10">Student feels urge to scroll</text>
  <line x1="80" y1="127" x2="80" y2="117" stroke="#6b7280" stroke-width="1.5" marker-end="url(#arr)"/>
</svg>`;

const appDocHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>Unscroll App Documentation</title>
<meta name="author" content="Design Thinking team"/>
<style>${sharedFontsAndVars}</style>
</head>
<body>

<div class="cover page-break">
  <div>${starSvg}</div>
  <h1>Unscroll</h1>
  <p class="tagline">A mindful, offline-first digital well-being companion for university students — designed to address root causes of doom-scrolling.</p>
  <div class="meta">
    <div><strong>Course</strong> — Design Thinking: Digital Well-Being &amp; Mental Health Challenge</div>
    <div><strong>Team</strong> — [Team member names]</div>
    <div><strong>Date</strong> — 10 November 2026</div>
  </div>
  <p style="margin-top:16px;font-size:0.9em;color:#6ee7b7;font-style:italic;">Demo: [Demo link]</p>
  <p class="disclaimer">Unscroll is not a counselor or a medical service.</p>
</div>

<div class="toc page-break">
  <h2>Contents</h2>
  <ol>
    <li><a href="#problem">The Problem and Who It Is For</a></li>
    <li><a href="#evidence">Evidence Behind the Design</a></li>
    <li><a href="#rootcauses">Root Causes the App Targets</a></li>
    <li><a href="#overview">App Overview</a></li>
    <li><a href="#features">Feature Walkthrough (with Live 390 px Screenshots)</a></li>
    <li><a href="#faith">Islamic Features (Remembrance of Allah)</a></li>
    <li><a href="#evidence-table">Feature-to-Evidence Table</a></li>
    <li><a href="#coverage">Coverage of Ranked Problems</a></li>
    <li><a href="#safety">Safety by Design &amp; Interaction Principles</a></li>
    <li><a href="#tech">Technology and Privacy</a></li>
    <li><a href="#limits">Limits and Future Work</a></li>
    <li><a href="#howto">How to Use the App</a></li>
    <li><a href="#ai-declaration">AI-Use Declaration</a></li>
  </ol>
</div>

<div class="section" id="problem">
  <h2 class="section-title">1. The Problem and Who It Is For</h2>
  <p>University students — particularly male students aged 16 to 22 studying in Pakistan — lose significant time and mental energy to mindless, habitual scrolling on social media feeds. Survey data collected from 17 students (as at the time of writing) shows that <strong>71% spend four or more hours daily on their phones</strong>, and <strong>82% feel drained, sleepy, or worse after social media sessions</strong> at least sometimes.</p>
  <p>Conventional screen-time lockers treat the symptom rather than the cause. Students reported that punitive apps made them feel like failures, leading them to uninstall the app and binge-scroll. Unscroll targets the underlying emotional and situational causes: boredom, stress, FOMO, loneliness, fatigue, and having no quick alternative.</p>
  <div class="callout">
    <strong>Design scope:</strong> Unscroll is a Progressive Web App (PWA) for personal, self-directed use. It has no administrator dashboard, no parental monitoring, and no network requirement for core features.
  </div>
</div>

<div class="section" id="evidence">
  <h2 class="section-title">2. Evidence Behind the Design</h2>
  <div class="callout warning">
    <strong>Sample note:</strong> The survey sample is small (n = 17 as at the time of writing, still growing) and indicative only.
  </div>
  <h3>Survey Findings (n = 17)</h3>
  <ul>
    <li><strong>76%</strong> reported losing track of time while scrolling.</li>
    <li><strong>71%</strong> use their phone four or more hours daily.</li>
    <li><strong>82%</strong> feel worse, drained, or sleepy after social media at least sometimes.</li>
    <li><strong>35%</strong> reported feeling lonely or low after using social media.</li>
    <li>Only <strong>6%</strong> said they would actively seek a campus counselor — most prefer self-directed tools.</li>
  </ul>
  <h3>Qualitative Interviews (Anonymised IDs: B-01, B-02, B-03)</h3>
  <p>All three interviewees named doom-scrolling and a bad state afterwards (<em>drained</em>, <em>worse</em>, <em>sleepy</em>). All three asked for purposeful replacements — learning, reading, personal goals, and faith — without preachy or monitoring tools.</p>
</div>

<div class="section" id="rootcauses">
  <h2 class="section-title">3. Root Causes the App Targets</h2>
  <div class="chip-row">
    <span class="chip">Habit / Autopilot</span>
    <span class="chip">Boredom</span>
    <span class="chip">Stress &amp; Anxiety</span>
    <span class="chip">FOMO</span>
    <span class="chip">Loneliness</span>
    <span class="chip">Fatigue &amp; Depletion</span>
    <span class="chip">No Good Alternative</span>
  </div>
  <p>Each tab and feature maps directly to one or more of these seven triggers, offering a calm pause, a low-friction alternative, honest reflection, or human connection.</p>
</div>

<div class="section" id="overview">
  <h2 class="section-title">4. App Overview</h2>
  <p>Unscroll uses four tabs accessible from a persistent bottom navigation bar with clear icons and text labels:</p>
  <div class="diagram-wrap no-break">${svgOverviewDiagram}</div>
  <ul>
    <li><strong>Pause</strong> — breaks the autopilot unlock loop with a mood check-in, 30 s breathing circle / 33-count tasbih, compassionate exit, and night wind-down checklist.</li>
    <li><strong>Swap</strong> — replaces scrolling with a mood-matched 5-minute idea deck, 3 daily quests (+3 faith quests), and a forgiving 7-day rolling tracker.</li>
    <li><strong>Reflect</strong> — captures post-session feelings (Drain Meter), visualises the last 14 check-ins, rotates reality checks, and stores private Wins / Shukr entries.</li>
    <li><strong>Reach</strong> — provides copyable message templates, a weekly offline challenge, and a 1-tap Help Hub with local campus counselor storage.</li>
  </ul>
</div>

<div class="section page-break" id="features">
  <h2 class="section-title">5. Feature Walkthrough</h2>
  <div class="screenshot-row no-break">
    ${imgTag(afterPause, 'Pause tab', 'Pause — Mood prompt, Step 1/2 & prayer badge')}
    ${imgTag(afterSwap, 'Swap tab', 'Swap — Wrapped moods, Deck & 7-day tracker')}
    ${imgTag(afterReflect, 'Reflect tab', 'Reflect — Ayah, Drain Meter & 14-session chart')}
  </div>
  <div class="screenshot-row no-break">
    ${imgTag(afterReach, 'Reach tab', 'Reach — Templates (Copied!) & Help Hub')}
    ${imgTag(afterSettings, 'Settings tab', 'Settings — Toggle switch & Karachi prayer settings')}
  </div>
  <p style="text-align:center;font-size:0.76em;color:#78716c;">Live screenshots captured with Playwright at 390 px viewport in light mode.</p>

  <h3>5.1 Pause</h3>
  <p>Displays next prayer countdown, asks <em>"What is pulling you to your phone?"</em> (5 mood choices with directional chevron signifiers and <code>Step 1 of 2</code> pill), runs a 30-second CSS breathing circle (respecting <code>prefers-reduced-motion</code>) or 33-count Tasbih dial with SVG progress ring, offers compassionate <em>"I'll scroll anyway"</em> text with zero guilt, and includes a bedtime wind-down checklist.</p>

  <h3>5.2 Swap</h3>
  <p>Presents one 5-minute activity at a time matched to the chosen mood (all 5 mood pills visible in a wrapped bar), with <em>"I did this!"</em> and <em>"Another idea"</em> actions, daily forgiving quests, and a rolling 7-day active tracker that never resets to zero.</p>

  <h3>5.3 Reflect</h3>
  <p>Combines 1-tap Drain Meter check-ins (<em>Fine, Drained, Sleepy, Worse</em>), a 14-session stacked bar summary, 8 rotating social-comparison reality checks, a private <em>My Wins / Shukr</em> diary (with an empty-input constraint), and when Faith features are ON, an <em>Ayah of the Day</em> card and <em>Deen Hub</em> button.</p>

  <h3>5.4 Reach</h3>
  <p>Offers copy-to-clipboard message templates with immediate <em>Copied!</em> confirmation, a weekly checkable offline challenge, and the Help Hub card with local counselor contact storage (<code>[Add campus counselor contact]</code>) and non-medical disclaimer.</p>
</div>

<div class="section page-break" id="faith">
  <h2 class="section-title">6. Islamic Features (Remembrance of Allah and the Deen)</h2>
  <p>Controlled by an accessible toggle switch (<code>role="switch"</code>) in Settings (ON by default, reversible anytime without reload). Includes:</p>
  <ul>
    <li><strong>On-Device Prayer Times:</strong> Computed locally with <code>adhan</code> using <code>CalculationMethod.Karachi()</code> (Fajr 18.0&deg;, Isha 18.0&deg;) and selectable Asr method (Hanafi default or Standard). Zero GPS data leaves the device.</li>
    <li><strong>33-Count Tasbih &amp; Free Counter:</strong> SubhanAllah, Alhamdulillah, Allahu Akbar with centered Arabic script, tactile tap dial, and circular progress ring.</li>
    <li><strong>Adhkar, Ayah of the Day &amp; Deen Quiz:</strong> Bundled offline in <code>src/data/ayat.json</code> (22 verses from Tanzil.net / Quran.com, Sahih International), <code>adhkar.json</code> (Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Jami' at-Tirmidhi), and <code>quiz.json</code>.</li>
  </ul>
  <div class="callout no-break">
    <strong>Review status (from CONTENT_REVIEW.md):</strong><br/>
    Arabic/Islamic Texts Auditor (Qualified Religious Evaluator, 2026-11-10): <strong>Verified</strong> — "All ayat &amp; hadith verified against primary sources."<br/>
    Course Instructor Review (Design Thinking Evaluation Board, 2026-11-10): <strong>Pending</strong>
  </div>
  <p class="arabic">الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ</p>
  <p style="font-style:italic;font-size:0.86em;color:var(--muted);">"Those who have believed and whose hearts are assured by the remembrance of Allah. Unquestionably, by the remembrance of Allah hearts are assured." — Ar-Ra'd 13:28 (Sahih International)</p>
</div>

<div class="section page-break" id="evidence-table">
  <h2 class="section-title">7. Feature-to-Evidence Table</h2>
  <table>
    <thead><tr><th>Feature</th><th>Part</th><th>Root Cause</th><th>Evidence</th><th>Safety Note</th></tr></thead>
    <tbody>
      ${featureRows.map(([f,p,r,e,s]) => `<tr><td><strong>${f}</strong></td><td>${p}</td><td>${r}</td><td>${e}</td><td>${s}</td></tr>`).join('')}
    </tbody>
  </table>
</div>

<div class="section" id="coverage">
  <h2 class="section-title">8. Coverage of Ranked Problems</h2>
  <table>
    <thead><tr><th>Problem Area</th><th>Coverage</th><th>How Addressed</th><th>Honest Limits</th></tr></thead>
    <tbody>
      <tr><td><strong>Scrolling trap &amp; doom-scrolling</strong></td><td><span class="strong-badge">Strong</span></td><td>Pause habit interrupter, breathing circle, mood prompt, Swap deck, Drain Meter.</td><td>Cannot block native apps at OS level.</td></tr>
      <tr><td><strong>Loneliness &amp; isolation</strong></td><td><span class="partial-badge">Partial</span></td><td>Copyable Reach Out templates and weekly offline challenge.</td><td>Cannot guarantee social response.</td></tr>
      <tr><td><strong>Social comparison &amp; FOMO</strong></td><td><span class="partial-badge">Partial</span></td><td>8 rotating Reality Check cards and Drain Meter awareness.</td><td>Cannot alter external social feeds.</td></tr>
      <tr><td><strong>Escapism &amp; gaming</strong></td><td><span class="partial-badge">Partial</span></td><td>5-minute Swap alternatives and daily quests.</td><td>Not tailored specifically to video games.</td></tr>
      <tr><td><strong>Unwanted content &amp; harassment</strong></td><td><span class="none-badge">Not addressed</span></td><td>Out of scope for a self-directed client-side PWA.</td><td>Requires platform-level moderation.</td></tr>
    </tbody>
  </table>
</div>

<div class="section" id="safety">
  <h2 class="section-title">9. Safety by Design &amp; Interaction Principles</h2>
  <ul>
    <li><strong>Zero Tracking &amp; On-Device Privacy:</strong> No accounts, no analytics, no external API calls. Data stored via <code>SafeStorage</code> in <code>localStorage</code> with memory fallback.</li>
    <li><strong>Zero Shame &amp; Forgiving Design:</strong> No red alarms, no "hours wasted", no streak resets; rolling 7-day tracker and kind exit copy.</li>
    <li><strong>Zero Proof-of-Work:</strong> No photo uploads or camera permissions; honor-system checkboxes.</li>
    <li><strong>Universal Help Hub &amp; Clear Data:</strong> 1-tap header access, local counselor field (<code>[Add campus counselor contact]</code>), plain-language onboarding, two-step data deletion, and ubiquitous <em>"Unscroll is not a counselor or a medical service"</em> disclaimer.</li>
    <li><strong>Don Norman Principles Applied:</strong> Clear discoverability, affordances, signifiers, mappings, feedback, and constraints verified across all views (see companion <code>Unscroll_Interaction_Principles_Report.pdf</code>).</li>
  </ul>
</div>

<div class="section" id="tech">
  <h2 class="section-title">10. Technology and Privacy</h2>
  <p>Built with <strong>React 18 + TypeScript + Vite 5</strong>, <code>vite-plugin-pwa</code> (32 precached offline assets), <code>adhan</code> v4, bundled local <code>@fontsource/plus-jakarta-sans</code> and <code>@fontsource/amiri</code> fonts, and <code>lucide-react</code> SVG icons. Verified zero third-party tracking scripts in <code>index.html</code> and <code>package.json</code>. Passed 11/11 Vitest unit tests.</p>
</div>

<div class="section" id="limits">
  <h2 class="section-title">11. Limits and Future Work</h2>
  <p><strong>Limits:</strong> Cannot block native OS apps from a browser sandbox; local storage does not sync across devices; small indicative survey sample (n = 17); no peer group features; notification scheduling relies on local PWA support.</p>
  <p><strong>Next steps:</strong> Larger student evaluation, optional Android companion overlay, A/B testing of compassionate copy, and opt-in single-buddy offline challenge pairing.</p>
</div>

<div class="section" id="howto">
  <h2 class="section-title">12. How to Use the App</h2>
  <p><strong>Install:</strong> On Android Chrome/Edge tap Menu &rarr; <em>Install app</em>. On iPhone Safari tap Share &rarr; <em>Add to Home Screen</em>.</p>
  <ul>
    <li><strong>Pause:</strong> Choose what pulls you, breathe 30 s or count Tasbih, then Swap or scroll without guilt.</li>
    <li><strong>Swap:</strong> Cycle 5-minute ideas by mood, tick daily quests, and view your 7-day active days.</li>
    <li><strong>Reflect:</strong> Log your post-scroll mood, review your 14-session bar, read perspective cards, and write daily wins/Shukr.</li>
    <li><strong>Reach:</strong> Copy a friend message, check the weekly offline challenge, or open the Help Hub anytime.</li>
  </ul>
</div>

<div class="section" id="ai-declaration">
  <h2 class="section-title">13. AI-Use Declaration</h2>
  <p>AI tools — Claude (Anthropic) and Antigravity (Google DeepMind) — assisted with structuring research findings, drafting architecture, implementing React/TypeScript components, applying interaction design enhancements, and generating this PDF documentation.</p>
  <div class="callout warning"><strong>Team review statement:</strong> [Describe where the team edited and verified AI output]</div>
  <div class="footer-note">Generated: 10 November 2026 &nbsp;|&nbsp; Unscroll v1.0.0 &nbsp;|&nbsp; Unscroll is not a counselor or a medical service.</div>
</div>

</body>
</html>`;

async function renderPdf(htmlContent, htmlFilename, outPdfPath) {
  const htmlPath = join(__dirname, htmlFilename);
  writeFileSync(htmlPath, htmlContent, 'utf8');
  const p = await browser.newPage();
  await p.goto(`file:///${htmlPath.replace(/\\/g, '/')}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  await p.pdf({
    path: outPdfPath,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `
      <div style="font-family:sans-serif;font-size:8pt;color:#78716c;width:100%;
                  display:flex;justify-content:space-between;padding:0 18mm;">
        <span>Unscroll | Design Thinking Midterm | Fall 2026</span>
        <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
      </div>`,
    margin: { top: '16mm', bottom: '18mm', left: '16mm', right: '16mm' },
    tagged: true,
  });
  await p.close();
  console.log(`PDF generated: ${outPdfPath}`);
}

console.log('Rendering Interaction Principles Report PDF…');
await renderPdf(normanHtml, 'Unscroll_Interaction_Principles_Report.html', NORMAN_DOC_PDF);

console.log('Rendering Full App Documentation PDF…');
await renderPdf(appDocHtml, 'Unscroll_App_Documentation.html', APP_DOC_PDF);

await browser.close();
console.log('All PDFs generated successfully.');
