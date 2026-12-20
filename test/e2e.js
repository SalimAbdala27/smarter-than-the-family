'use strict';
// End-to-end test in real browsers: one TV page and four phones play every game through the actual screens.
//   npm run e2e                         (starts its own server)
//   BASE_URL=https://smarter-than-the-family.onrender.com npm run e2e   (tests the live site)
// Needs Playwright (npm i -D playwright && npx playwright install chromium) or CHROME=/path/to/chrome.
// Screenshots of every new screen go to test/e2e-shots/. Fails on page errors, broken requests,
// a TV screen that needs scrolling, or a phone screen wider than the phone.
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  console.error('Playwright not found. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

const OUT = path.join(__dirname, 'e2e-shots');
const GAMES = (process.env.GAMES || 'storytime,headtohead,pubquiz,longshots,saywhat,stopthebus,imposter').split(',');
const NAMES = ['SALIM', 'NAN', 'DAD', 'BEX'];
const WORDS = ['Banana', 'Beyonce', 'Brighton', 'Bear', 'Biscuits', 'Batman', 'Burger', 'Bolton'];
const SKIP_AFTER = Number(process.env.SKIP_AFTER || 7000); // the TV skips a screen that sits still this long
const GAME_CAP = 6 * 60 * 1000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const problems = [];
const fail = (msg) => { problems.push(msg); console.log('  ✗', msg); };

async function startServer() {
  if (process.env.BASE_URL) return { base: process.env.BASE_URL.replace(/\/$/, ''), stop: () => {} };
  const port = 4300 + Math.floor(Math.random() * 500);
  const proc = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js')], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
  await sleep(1500);
  return { base: `http://localhost:${port}`, stop: () => proc.kill() };
}

function watch(page, label) {
  page.on('pageerror', (e) => fail(`${label} page error: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) fail(`${label} ${r.status()} ${r.url()}`); });
}

// One step of a phone "playing": type into whatever box is showing and press the obvious button.
async function phoneStep(ph, i) {
  return ph.evaluate(({ i, WORDS }) => {
    const vis = (el) => el && el.offsetParent !== null && !el.disabled;
    const main = document.querySelector('#main');
    if (!main) return '';
    const word = WORDS[(i + Math.floor(Date.now() / 3000)) % WORDS.length];
    const set = (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
    // Stop the Bus: fill every category with the round's letter
    const stb = [...main.querySelectorAll('input[data-ci]')].filter(vis);
    if (stb.length) {
      const letter = (document.querySelector('.stb-letter, .letter') || {}).textContent || 'B';
      stb.forEach((el) => { if (!el.value) set(el, `${letter.trim().slice(-1)}${word.slice(1).toLowerCase()}`); });
      const stop = document.querySelector('#stopBus');
      if (i === 0 && vis(stop)) { stop.click(); return 'stop'; }
      return 'fill';
    }
    const boxes = ['#answer', '#impClue', '#impGuess', '#lsShot', '#swGuess'].map((s) => main.querySelector(s)).filter(vis);
    for (const b of boxes) {
      if (!b.value) set(b, word);
      const btn = main.querySelector({ '#impClue': '#impSend', '#impGuess': '#impGuessBtn', '#lsShot': '#lsShoot', '#swGuess': '#swBtn' }['#' + b.id] || '#submit');
      if (vis(btn)) { btn.click(); return `typed ${b.id}`; }
      b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      return `typed ${b.id}`;
    }
    // Pick something: quiz answers, votes, word choices
    const picks = [...main.querySelectorAll('[data-choice], [data-vote], [data-pid], [data-w], [data-mi]')].filter((el) => vis(el) && !el.classList.contains('sel'));
    if (picks.length && !main.querySelector('.opt-btn.sel, [data-choice].sel')) { picks[(i * 3) % picks.length].click(); return 'picked'; }
    for (const s of ['#impReady', '#submit', '#submitQuiz', '#swHintBtn']) { const b = main.querySelector(s); if (vis(b) && !b.classList.contains('on')) { b.click(); return `pressed ${s}`; } }
    return '';
  }, { i, WORDS });
}

async function tvCheck(tv, label) {
  const r = await tv.evaluate(() => {
    const m = document.querySelector('#main');
    return { doc: document.documentElement.scrollHeight, win: innerHeight, over: m.scrollHeight - m.clientHeight, zoom: parseFloat(m.style.zoom) || 1 };
  });
  if (r.doc > r.win + 2) fail(`${label}: TV page scrolls (${r.doc} > ${r.win})`);
  if (r.over > 6) fail(`${label}: TV content cut off by ${r.over}px`);
  return r;
}

async function phoneCheck(ph, label) {
  const r = await ph.evaluate(() => ({ w: document.documentElement.scrollWidth, win: innerWidth }));
  if (r.w > r.win + 1) fail(`${label}: phone screen wider than the phone (${r.w} > ${r.win})`);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.readdirSync(OUT).forEach((f) => fs.unlinkSync(path.join(OUT, f)));
  const srv = await startServer();
  console.log('Testing', srv.base);
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const tv = await browser.newPage({ viewport: { width: Number(process.env.TV_W || 1600), height: Number(process.env.TV_H || 900) } });
    watch(tv, 'TV');
    tv.on('dialog', (d) => d.accept());
    await tv.goto(`${srv.base}/host`);
    await tv.waitForFunction(() => document.querySelectorAll('.code3d span, .code span').length === 4, null, { timeout: 60000 });
    const code = await tv.evaluate(() => [...document.querySelectorAll('.code3d span')].map((x) => x.textContent).join(''));
    console.log('Room', code);

    // Four phones join; each customises their character
    const phones = [];
    for (const [i, name] of NAMES.entries()) {
      const ph = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      watch(ph, name);
      await ph.goto(`${srv.base}/?code=${code}`);
      await ph.fill('#name', name);
      await ph.click('#join');
      await ph.waitForSelector('[data-czp="open"]', { timeout: 20000 });
      await ph.click('[data-czp="open"]');
      await ph.waitForSelector('[data-cz]');
      const picks = [['top', ['tee', 'hoodie', 'tracksuit', 'jumper'][i]], ['hat', ['cap', 'santa', 'none', 'crown'][i]], ['eyes', ['none', 'shades', 'glasses', 'none'][i]], ['extra', ['scarf', 'none', 'chain', 'cape'][i]]];
      for (const [k, v] of picks) { await ph.click(`[data-cz="${k}"][data-v="${v}"]`); await sleep(250); }
      await ph.click(`.cz-swatches [data-cz="colour"] >> nth=${i * 3}`);
      await sleep(400);
      if (i === 0) await ph.screenshot({ path: path.join(OUT, '00-phone-customise.png'), fullPage: true });
      await ph.click('[data-czp="close"] >> nth=0');
      phones.push(ph);
    }
    await sleep(2500);
    const lobbyPlayers = await tv.evaluate(() => document.querySelectorAll('.name-chip, .avatar-chip').length);
    if (lobbyPlayers !== NAMES.length) fail(`TV lobby shows ${lobbyPlayers} players, expected ${NAMES.length}`);
    const styled = await tv.evaluate(() => fetch('/').then(() => true));
    if (!styled) fail('server stopped answering');
    await tvCheck(tv, 'lobby');
    await tv.screenshot({ path: path.join(OUT, '01-tv-lobby.png') });
    await phones[1].screenshot({ path: path.join(OUT, '01-phone-lobby.png') });

    let shot = 2;
    for (const game of GAMES) {
      console.log(`\n▶ ${game}`);
      await tv.waitForSelector(`[data-game="${game}"]`, { timeout: 20000 });
      await tv.click(`[data-game="${game}"]`);
      await sleep(300);
      // shorter games for testing
      for (const sel of ['[data-count="10"]', '[data-pictures="8"]', '[data-rounds="3"]', '[data-shots="7"]']) { const b = await tv.$(sel); if (b) await b.click().catch(() => {}); }
      await tv.click('[data-start]');
      const t0 = Date.now();
      let last = '';
      let lastChange = Date.now();
      const seen = [];
      while (Date.now() - t0 < GAME_CAP) {
        await sleep(650);
        const scene = await tv.evaluate(() => document.querySelector('#main').dataset.scene || '');
        if (scene !== last) {
          last = scene; lastChange = Date.now();
          seen.push(scene.split('|').pop());
          await sleep(900); // let the entrance animations settle
          const name = `${String(shot++).padStart(2, '0')}-${game}-${scene.replace(/[^a-z0-9]+/gi, '_').slice(-40)}`;
          await tvCheck(tv, `${game} ${scene}`);
          await tv.screenshot({ path: path.join(OUT, `${name}-tv.png`) });
          await phoneCheck(phones[1], `${game} ${scene}`);
          await phones[1].screenshot({ path: path.join(OUT, `${name}-phone.png`) });
        }
        if (/lobby/.test(scene) && seen.length > 1) break;

        for (const [i, ph] of phones.entries()) await phoneStep(ph, i).catch(() => {});
        if (Date.now() - lastChange > SKIP_AFTER) {
          const skip = await tv.$('#skip');
          // no skip button means it's the last screen: back to the lobby
          if (skip) await skip.click().catch(() => {}); else await tv.click('#lobby').catch(() => {});
          lastChange = Date.now();
        }
      }
      if (Date.now() - t0 >= GAME_CAP) fail(`${game}: didn't finish in ${GAME_CAP / 60000} minutes (last screen ${last})`);
      console.log(`  screens: ${seen.join(' → ')}`);
      await sleep(1200);
    }
  } finally {
    await browser.close();
    srv.stop();
  }
  console.log(`\nScreenshots in ${OUT}`);
  if (problems.length) { console.log(`\n${problems.length} problem(s):\n- ${[...new Set(problems)].join('\n- ')}`); process.exit(1); }
  console.log('\nE2E ALL GOOD');
})().catch((e) => { console.error('E2E FAILED', e); process.exit(1); });
