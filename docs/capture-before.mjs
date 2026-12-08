import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BEFORE_DIR = join(__dirname, 'screenshots', 'before');
const BASE_URL = 'http://localhost:3000';

if (!existsSync(BEFORE_DIR)) mkdirSync(BEFORE_DIR, { recursive: true });

function localDateOffset(daysAgo) {
  const d = new Date(Date.now() - daysAgo * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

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
    { id: 'ci-1', timestamp: Date.now() - 0 * 3600000, rating: 'Fine' },
    { id: 'ci-2', timestamp: Date.now() - 5 * 3600000, rating: 'Drained' },
    { id: 'ci-3', timestamp: Date.now() - 12 * 3600000, rating: 'Worse' },
    { id: 'ci-4', timestamp: Date.now() - 24 * 3600000, rating: 'Fine' },
    { id: 'ci-5', timestamp: Date.now() - 36 * 3600000, rating: 'Sleepy' },
    { id: 'ci-6', timestamp: Date.now() - 48 * 3600000, rating: 'Drained' },
    { id: 'ci-7', timestamp: Date.now() - 60 * 3600000, rating: 'Fine' },
    { id: 'ci-8', timestamp: Date.now() - 72 * 3600000, rating: 'Worse' },
    { id: 'ci-9', timestamp: Date.now() - 84 * 3600000, rating: 'Fine' },
    { id: 'ci-10', timestamp: Date.now() - 96 * 3600000, rating: 'Drained' },
    { id: 'ci-11', timestamp: Date.now() - 108 * 3600000, rating: 'Sleepy' },
    { id: 'ci-12', timestamp: Date.now() - 120 * 3600000, rating: 'Fine' },
    { id: 'ci-13', timestamp: Date.now() - 132 * 3600000, rating: 'Worse' },
    { id: 'ci-14', timestamp: Date.now() - 144 * 3600000, rating: 'Fine' },
  ]),
  unscroll_wins: JSON.stringify([
    { id: 'win-1', timestamp: Date.now(), text: 'Finished my algorithms assignment' },
    { id: 'win-2', timestamp: Date.now() - 86400000, text: 'Went for a 15-minute walk after Asr' },
    { id: 'win-3', timestamp: Date.now() - 2 * 86400000, text: 'Called home and spoke with family' },
  ]),
  unscroll_quest_states: JSON.stringify({
    [localDateOffset(0)]: ['quest-move'],
  }),
};

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  colorScheme: 'light',
});
const page = await context.newPage();

await page.addInitScript((data) => {
  for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v);
}, DEMO_STORAGE);

await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 30000 });
await page.reload({ waitUntil: 'networkidle' });

for (const [name, hash] of [
  ['pause', '#pause'],
  ['swap', '#swap'],
  ['reflect', '#reflect'],
  ['reach', '#reach'],
  ['settings', '#settings'],
]) {
  await page.goto(`${BASE_URL}/${hash}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(BEFORE_DIR, `${name}.png`), fullPage: false });
  console.log(`Captured before/${name}.png`);
}

// Also capture Pause -> Tasbih active screen (before)
await page.goto(`${BASE_URL}/#pause`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.getByRole('button', { name: /Bored/i }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: join(BEFORE_DIR, 'pause_breath.png'), fullPage: false });
await page.getByRole('button', { name: /^Tasbih$/i }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: join(BEFORE_DIR, 'pause_tasbih.png'), fullPage: false });

// Also capture Reflect scrolled down to Drain Meter & WinsList
await page.goto(`${BASE_URL}/#reflect`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.evaluate(() => window.scrollTo(0, 420));
await page.waitForTimeout(200);
await page.screenshot({ path: join(BEFORE_DIR, 'reflect_drain.png'), fullPage: false });

await browser.close();
console.log('All BEFORE screenshots captured.');
