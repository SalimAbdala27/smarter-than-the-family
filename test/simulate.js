'use strict';
// End-to-end bot test: a host and N bot phones play every game to the end.
// Run: npm test   (uses port 3999)
process.env.PORT = process.env.PORT || '3999';
process.env.FAMILY_DATA_DIR = require('path').join(require('os').tmpdir(), 'family-test');
const { io: Client } = require('socket.io-client');
const { server } = require('../server/index');

const URL = `http://localhost:${process.env.PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const emit = (s, ev, d) => new Promise((r) => s.emit(ev, d, r));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const LS = require('../server/games/longshots')._questions;
const SW = require('../server/games/saywhat')._puzzles;
const WORDS = ['soggy', 'Slough', 'badger', 'Greggs', 'twerking', 'Blimey', '47', 'gravy', 'Danny Dyer', 'crumpets'];

function bot(name) {
  const s = Client(URL, { forceNew: true, transports: ['websocket'] });
  const b = { name, s, state: null, acted: new Set() };
  s.on('state', (st) => { b.state = st; act(b); });
  return b;
}

function act(b) {
  const g = b.state.game;
  if (!g) return;
  const once = (k, fn) => { if (b.acted.has(k)) return; b.acted.add(k); setTimeout(fn, 20 + Math.random() * 80); };
  const send = (type, data) => b.s.emit('player:action', { type, data });
  if (g.id === 'storytime') {
    if (g.screen === 'write') g.tasks.filter((t) => !t.filled).forEach((t) => once(`st${g.title}${t.i}`, () => send('fill', { i: t.i, value: pick(WORDS) })));
    if (g.screen === 'vote' && g.myVote == null && g.options.length) once(`sv${g.title}`, () => send('vote', { i: pick(g.options).i }));
  }
  if (g.id === 'headtohead') {
    if (g.screen === 'write' || g.screen === 'finalWrite') g.tasks.filter((t) => !t.answered).forEach((t) => once(`hw${g.screen}${g.round}${t.prompt}`, () => (Math.random() < 0.15 ? send('safety', { mi: t.mi }) : send('answer', { mi: t.mi, value: `${b.name} says ${pick(WORDS)}` }))));
    if (g.screen === 'battle' && !g.inBattle && !g.myVote) once(`hv${g.round}${g.battle.prompt}`, () => send('vote', { pid: pick([g.battle.a.pid, g.battle.b.pid]) }));
    if (g.screen === 'finalVote' && !g.myVote && g.final.answers.length) once('hfv', () => send('vote', { pid: pick(g.final.answers).pid }));
  }
  if (g.id === 'stopthebus' && g.screen === 'write') {
    // ALI and BEX write the same word (BEX as a plural) so it must count as shared; CHAZ writes only the letter.
    const val = (i) => (b.name === 'CHAZ' ? g.letter : b.name === 'BEX' ? `${g.letter}ob${'abcdefgh'[i]}s` : b.name === 'ALI' ? `${g.letter}ob${'abcdefgh'[i]}` : `${g.letter}${pick(['ella', 'onkey', 'ranada', 'ottle'])}`);
    // ALI fills only 6 of 8 (75%), which must be enough to stop the bus.
    g.categories.forEach((c, i) => { if (!(b.name === 'ALI' && i >= 6)) once(`sb${g.round}${i}`, () => send('fill', { ci: i, value: val(i) })); });
    if (b.name === 'ALI' && g.canStop) once(`stop${g.round}`, () => setTimeout(() => send('stop'), 700));
  }
  if (g.id === 'imposter') {
    if (g.screen === 'reveal' && !g.amReady) once(`ir${g.round}`, () => send('ready'));
    if (g.screen === 'clue' && g.myTurn) once(`ic${g.round}-${g.pass}`, () => send('clue', { text: pick(['tasty', 'big', 'loud', 'round', 'old']) }));
    if (g.screen === 'vote' && !g.myVote) {
      const others = g.table.filter((x) => x.id !== b.state.me.id);
      once(`iv${g.round}`, () => send('vote', { pid: pick(others).id }));
    }
    if (g.screen === 'guess' && g.isImposter) once(`ig${g.round}`, () => send('guess', { text: 'pizza' }));
  }
  if (g.id === 'saywhat' && g.hint) global.__swHint = g.hint;
  if (g.id === 'saywhat' && g.screen === 'picture' && !g.mine) {
    once(`sw${g.gid}-${g.n}`, async () => {
      const pz = SW.find((x) => JSON.stringify(x.s) === JSON.stringify(g.scene));
      if (b.name === 'ALI') { setTimeout(() => global.__host.emit('host:action', { type: 'next' }), 3300); return send('guess', { text: pz.a[0].toUpperCase() }); }
      if (b.name === 'BEX') { const r = await emit(b.s, 'player:action', { type: 'guess', data: { text: 'banana split' } }); b.lastWrong = r && r.wrong; setTimeout(() => send('guess', { text: `like ${pz.a[0]}` }), 2700); return undefined; }
      if (b.name === 'CHAZ') { send('hint'); return send('guess', { text: 'no idea' }); }
      if (b.name === 'DEV') return send('hint');
      return undefined;
    });
  }
  if (g.id === 'longshots' && g.screen === 'shot' && !g.myShot) {
    once(`ls${g.n}`, () => {
      const q = LS.find((x) => x.q === g.question);
      // ALI always says the obvious answer, BEX copies it (crowded box), CHAZ goes rare, DEV talks nonsense.
      const byTier = q.answers.slice().sort((a, b) => a.tier - b.tier);
      const text = { ALI: byTier[0].name, BEX: byTier[0].name, CHAZ: byTier[byTier.length - 1].name.toUpperCase(), DEV: 'my nan' }[b.name] || pick(q.answers).name;
      send('shoot', { text });
    });
  }
  if (g.id === 'doodle') {
    if (g.screen === 'draw' && g.prompt && !g.myDrawn) once(`dd${g.round}`, () => send('drawing', { s: [{ c: 1, w: 10, p: [100, 100, 500, 500, 900, 200] }, { c: 9, w: 999, p: [5000, -3] }] }));
    if (g.screen === 'lie' && !g.isArtist && !g.myLie) once(`ddl${g.round}-${g.di}`, () => send('lie', { text: `${b.name} fake ${pick(WORDS)}` }));
    if (g.screen === 'pick' && !g.isArtist && !g.myPick) once(`ddp${g.round}-${g.di}`, () => send('pick', { id: pick(g.options.filter((o) => !o.mine)).id }));
  }
  if (g.id === 'stopthebus' && g.screen === 'review') {
    // one category at a time: remember each, so the test can check them all afterwards
    global.__stbReview = global.__stbReview || {};
    if (g.round === 1) global.__stbReview[g.ci] = { ci: g.ci, category: g.category, results: g.results };
    const target = g.results.find((r) => r.id !== b.state.me.id && r.text && r.name === 'DEV');
    if (target && Math.random() < 0.3) once(`v${g.round}${g.ci}`, () => send('veto', { pid: target.id, ci: g.ci }));
    // everyone taps All good, which moves on to the next category
    if (!g.myDone) once(`rd${g.round}-${g.ci}`, () => setTimeout(() => send('reviewDone'), 150));
  }
  if (g.id === 'pubquiz' && g.screen === 'chaseQ' && g.chase.question && g.chase.myAnswer == null) {
    once(`c${g.chase.n}`, () => send('answer', { choice: Math.random() < 0.6 ? 0 : Math.floor(Math.random() * 4) }));
  }
  if (g.id === 'pubquiz' && g.screen === 'question' && g.myAnswer == null) {
    once(`q${g.n}`, () => (g.question.kind === 'typed' ? send('answer', { text: pick(['Pacific', 'Edinburgh', 'Luigi', 'dunno']) }) : send('answer', { choice: Math.floor(Math.random() * 4) })));
  }
}

async function playGame(host, bots, gameId, options) {
  global.__host = host;
  const seen = new Set();
  let finished;
  let lastSkip = '';
  const done = new Promise((r) => { finished = r; });
  const onState = (st) => {
    const g = st.game;
    if (!g) return;
    seen.add(g.screen);
    // Host skips the "look at the screen" pauses so the test runs fast.
    if (['reveal', 'battleResult', 'scores', 'board', 'finalResult', 'chaseIntro', 'chaseReveal', 'review', 'roundScores', 'stopping', 'discuss', 'votereveal', 'roundResult', 'pickReveal', 'table', 'answer'].includes(g.screen) && !(g.id === 'saywhat' && g.screen === 'board' && false) && !(g.id === 'longshots' && g.screen === 'replay') && !(g.id === 'imposter' && g.screen === 'reveal') && !(g.id === 'stopthebus' && g.screen === 'review')) {
      // once per screen (a screen gets a new deadline each time it starts), so one screen is never skipped twice
      const key = `${g.screen}|${g.deadline}|${g.round}|${g.n}|${g.qi}`;
      if (key !== lastSkip) { lastSkip = key; setTimeout(() => host.emit('host:action', { type: 'next' }), 30); }
    }
    if (g.id === 'storytime' && g.screen === 'results') finished(st);
    if (g.id === 'awards' && ['intro', 'award'].includes(g.screen)) setTimeout(() => host.emit('host:action', { type: 'next' }), 30);
    if (g.screen === 'over' || g.screen === 'finale') finished(st);
  };
  host.on('state', onState);
  await sleep(600); // let stray timers from the previous game settle
  const res = await emit(bots[0].s, 'player:action', { type: 'ctl:start', data: { gameId, options } });
  if (res.error) throw new Error(res.error);
  const st = await Promise.race([done, sleep(60000).then(() => { throw new Error(`${gameId} timed out; screens: ${[...seen]}`); })]);
  host.off('state', onState);
  return { st, seen };
}

(async () => {
  await sleep(300);
  const host = Client(URL, { forceNew: true, transports: ['websocket'] });
  const { code } = await emit(host, 'host:create', {});
  console.log('room', code);
  const bots = ['ALI', 'BEX', 'CHAZ', 'DEV'].map(bot);
  for (const b of bots) {
    const r = await emit(b.s, 'player:join', { code, name: b.name });
    if (!r.ok) throw new Error(r.error);
    b.token = r.token;
  }
  // Duplicate name should be refused while that player is connected.
  const dup = await emit(Client(URL, { forceNew: true, transports: ['websocket'] }), 'player:join', { code, name: 'ali' });
  if (!dup.error) throw new Error('duplicate name allowed');

  let r = await playGame(host, bots, 'storytime', {});
  const story = r.st.game.story;
  const blanks = story.filter((p) => p.t === 'blank');
  console.log('Story Time ✓', r.st.game.title, `${blanks.length} blanks, screens:`, [...r.seen].join(' → '));
  console.log('   ', story.map((p) => (p.t === 'text' ? p.v : `«${p.v}»`)).join('').slice(0, 160) + '…');
  if (blanks.some((b) => b.missed)) throw new Error('story had missed blanks');

  // Reconnect test: drop a phone mid-game and resume with its token.
  bots[2].s.disconnect();
  await sleep(100);
  const back = Client(URL, { forceNew: true, transports: ['websocket'] });
  const rr = await emit(back, 'player:resume', { code, token: bots[2].token });
  if (!rr.ok) throw new Error('resume failed');
  bots[2].s = back;
  bots[2].acted.clear();
  back.on('state', (st) => { bots[2].state = st; act(bots[2]); });
  console.log('Reconnect ✓');

  await emit(host, 'host:action', { type: 'lobby' });
  r = await playGame(host, bots, 'headtohead', {});
  console.log('Head to Head ✓ screens:', [...r.seen].join(' → '));
  console.log('    scores:', r.st.game.scores.map((s) => `${s.name} ${s.score}`).join(', '));
  if (!r.st.game.scores.some((s) => s.score > 0)) throw new Error('nobody scored in head to head');

  await emit(host, 'host:action', { type: 'lobby' });
  // Host overrules a typed answer during reveal: score should move by exactly that player's points.
  let toggled = false;
  const toggler = (st) => {
    const g = st.game;
    if (toggled || !g || g.id !== 'pubquiz' || g.screen !== 'reveal' || g.question.kind !== 'typed' || !g.results.length) return;
    toggled = { pid: g.results[0].id, before: st.players.find((p) => p.id === g.results[0].id).score, right: g.results[0].right };
    host.emit('host:action', { type: 'toggle', data: { pid: toggled.pid } });
  };
  host.on('state', toggler);
  r = await playGame(host, bots, 'pubquiz', { count: 20, categories: ['geography', 'emoji', 'words', 'gaming'] });
  host.off('state', toggler);
  console.log('Pub Quiz ✓ screens:', [...r.seen].join(' → '), toggled ? `· host overrule tested (${toggled.right ? 'right→wrong' : 'wrong→right'})` : '· (no typed reveal hit)');
  console.log('    scores:', r.st.game.scores.map((s) => `${s.name} ${s.score}`).join(', '));
  if (!r.st.game.chase) throw new Error('final chase did not run');
  const t = r.st.game.chase.track;
  console.log('Final Chase ✓', `family at ${t.family}/${t.length}:`, t.runners.map((x) => `${x.name} started ${x.start} → ${x.status}${x.status === 'home' ? ` #${x.order + 1}` : ''} (+${x.bonus})`).join(', '));
  if (t.runners.some((x) => x.status === 'running')) throw new Error('runner left running');

  await emit(host, 'host:action', { type: 'lobby' });
  r = await playGame(host, bots, 'stopthebus', { rounds: 3, mode: 'random' });
  console.log('Stop the Bus ✓ screens:', [...r.seen].join(' → '));
  console.log('    scores:', r.st.game.scores.map((x) => `${x.name} ${x.score}`).join(', '));
  if (!r.st.game.scores.some((x) => x.score > 0)) { console.log(JSON.stringify(r.st.game).slice(0, 600)); throw new Error('nobody scored in stop the bus'); }
  const rv = Object.values(global.__stbReview || {}).sort((a, b) => a.ci - b.ci);
  if (rv.length !== 8) throw new Error(`every category should be checked one at a time, got ${rv.length}`);
  const by = (n) => rv.map((c) => c.results.find((x) => x.name === n));
  if (!by('CHAZ').every((x) => x.status === 'too-short' && x.points === 0)) { console.log(JSON.stringify(by('CHAZ'))); throw new Error('one-letter answers should score nothing'); }
  if (!r.seen.has('stopping')) throw new Error('ALI filled 6 of 8 and should have been able to stop the bus');
  { const S = require('../server/games/stopthebus.js'); const C = S.StopTheBus || S.default || S;
    const fake = (n) => ({ answers: { a: Array.from({ length: 8 }, (_, i) => (i < n ? 'Bob' : '')) }, categories: Array(8).fill('x'), letter: 'B', get needToStop() { return Object.getOwnPropertyDescriptor(C.prototype, 'needToStop').get.call(this); }, filledCount: C.prototype.filledCount });
    if (C.prototype.canStop.call(fake(5), 'a')) throw new Error('5 of 8 should not be enough to stop');
    if (!C.prototype.canStop.call(fake(6), 'a')) throw new Error('6 of 8 should be enough to stop'); }
  if (!by('ALI').slice(0, 6).every((x) => x.shared) || !by('BEX').slice(0, 6).every((x) => x.shared)) { console.log(JSON.stringify(rv.map((c) => c.results.map((x) => [x.name, x.text, x.status, x.shared])))); throw new Error('Bob and Bobs should count as the same answer'); }
  if (r.st.game.scores.find((x) => x.name === 'CHAZ').score !== 0) throw new Error('CHAZ should have 0');
  console.log('    one-letter answers score 0 ✓, plurals count as shared ✓, 6 of 8 stops the bus (5 doesn\'t) ✓');

  await emit(host, 'host:action', { type: 'lobby' });
  r = await playGame(host, bots, 'imposter', { rounds: 3, passes: 2 });
  console.log('Imposter ✓ screens:', [...r.seen].join(' → '));
  console.log('    scores:', r.st.game.scores.map((x) => `${x.name} ${x.score}`).join(', '));
  if (!r.st.game.scores.some((x) => x.score > 0)) throw new Error('nobody scored in imposter');

  await emit(host, 'host:action', { type: 'lobby' });
  // Say What You See: ALI gets it instantly (first + all 9 tiles), BEX gets it once a tile is off, CHAZ never does.
  r = await playGame(host, bots, 'saywhat', { pictures: 8 });
  const sw = Object.fromEntries(r.st.game.scores.map((x) => [x.name, x.score]));
  console.log('Say What You See ✓ screens:', [...r.seen].join(' → '), '·', Object.entries(sw).map(([n, s]) => `${n} ${s}`).join(', '));
  if (!(sw.ALI >= 8 * 1000 && sw.ALI <= 8 * 1100)) throw new Error(`whole picture: ALI should have 8000-8800, got ${sw.ALI}`);
  if (!(sw.BEX > 0 && sw.BEX < sw.ALI)) throw new Error('BEX scoring wrong');
  if (sw.CHAZ !== 0 || !bots[1].lastWrong) throw new Error('wrong guesses should score nothing');
  if (!global.__swHint || !/_/.test(global.__swHint)) throw new Error('hint vote should give everyone a hint');
  console.log('Say What You See hints ✓', global.__swHint);
  r = await playGame(host, bots, 'saywhat', { pictures: 8, tiles: true });
  const swt = Object.fromEntries(r.st.game.scores.map((x) => [x.name, x.score]));
  console.log('Say What You See (tiles) ✓', Object.entries(swt).map(([n, s]) => `${n} ${s}`).join(', '));
  if (swt.ALI !== 8 * 1200) throw new Error(`tiles: ALI should have 9600, got ${swt.ALI}`);

  // Doodle Bluff is locked: it must refuse to start and stay off the lobby's pickable list.
  const locked = await emit(host, 'host:action', { type: 'start', data: { gameId: 'doodle', options: {} } });
  if (!locked.error || !/locked/.test(locked.error)) throw new Error(`doodle should be locked, got ${JSON.stringify(locked)}`);
  if (!bots[0].state.games.find((x) => x.id === 'doodle').locked) throw new Error('doodle not marked locked in lobby');
  console.log('Doodle Bluff locked ✓');

  // Longshots: on the first replay the host allows DEV's off-list answer, then the game plays out.
  let allowed = null;
  const lsWatch = (st) => {
    const g = st.game;
    if (!g || g.id !== 'longshots' || g.screen !== 'replay') return;
    const key = `${g.n}`;
    if (lsWatch.done === key) return;
    const rows = Object.fromEntries(g.rows.map((x) => [x.player.name, x]));
    if (!allowed) {
      if (!(rows.ALI.tier === 1 && rows.ALI.crowded && rows.ALI.yards === 3)) throw new Error(`ALI should be a crowded tap-in: ${JSON.stringify(rows.ALI)}`);
      if (!(rows.CHAZ.tier >= 2 && !rows.CHAZ.crowded)) throw new Error(`CHAZ should be a rare goal: ${JSON.stringify(rows.CHAZ)}`);
      if (rows.DEV.allowed) { allowed = rows.DEV; lsWatch.done = key; setTimeout(() => host.emit('host:action', { type: 'next' }), 50); return; }
      if (rows.DEV.tier !== 0) throw new Error('DEV nonsense should be saved');
      host.emit('host:action', { type: 'toggle', data: { pid: rows.DEV.player.id } });
      return;
    }
    lsWatch.done = key;
    setTimeout(() => host.emit('host:action', { type: 'next' }), 50);
  };
  host.on('state', lsWatch);
  r = await playGame(host, bots, 'longshots', { packs: ['football', 'culture'], shots: 7 });
  host.off('state', lsWatch);
  if (!allowed || allowed.yards !== 30) throw new Error(`host allow did not give 30 yards: ${JSON.stringify(allowed)}`);
  console.log('Longshots ✓ screens:', [...r.seen].join(' → '));
  console.log('    yards:', r.st.game.scores.map((x) => `${x.name} ${x.score}`).join(', '));
  const lsScore = Object.fromEntries(r.st.game.scores.map((x) => [x.name, x.score]));
  if (!(lsScore.CHAZ > lsScore.ALI && lsScore.ALI === lsScore.BEX && lsScore.DEV === 30)) throw new Error('Longshots scoring looks wrong');

  await emit(host, 'host:action', { type: 'lobby' });
  // Shuffle a look and change colour in the lobby.
  const before = bots[0].state.me;
  await emit(bots[0].s, 'player:action', { type: 'look' });
  await emit(bots[0].s, 'player:action', { type: 'colour' });
  await sleep(100);
  const after = bots[0].state.me;
  if (after.look == null || after.colour === before.colour) throw new Error('look/colour did not change');
  if (new Set(bots[0].state.players.map((x) => x.colour)).size !== bots[0].state.players.length) throw new Error('colour clash');
  console.log('Look + colour ✓');

  if (bots[0].state.gamesPlayed < 6) throw new Error(`gamesPlayed is ${bots[0].state.gamesPlayed}`);
  r = await playGame(host, bots, 'awards', {});
  const aw = r.st.game.all;
  console.log('Awards ✓', aw.map((a) => `${a.emoji} ${a.title}: ${a.winners.map((w) => w.name).join('&')}`).join(' | '));
  if (!aw.length || !aw[aw.length - 1].final) throw new Error('no champion award');
  if (r.st.gamesPlayed !== bots[0].state.gamesPlayed) throw new Error('awards counted as a game');

  // Photos: two players add photos, then a quiz made only of "our photos".
  await emit(host, 'host:action', { type: 'lobby' });
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  let pr = await emit(bots[1].s, 'player:action', { type: 'photo:add', data: { data: png, kind: 'baby' } });
  if (!pr.ok) throw new Error(`photo add failed: ${pr.error}`);
  pr = await emit(bots[2].s, 'player:action', { type: 'photo:add', data: { data: png, kind: 'other', q: 'Where was this taken?', answer: 'Blackpool / Blackpool beach' } });
  if (!pr.ok) throw new Error(`photo add failed: ${pr.error}`);
  const bad = await emit(bots[2].s, 'player:action', { type: 'photo:add', data: { data: 'data:text/html;base64,PGI+', kind: 'baby' } });
  if (!bad.error) throw new Error('non-image accepted');
  await sleep(100);
  if (bots[1].state.me.photos.length !== 1 || bots[0].state.photoCount !== 2) throw new Error('photo counts wrong');
  const imgRes = await fetch(`${URL}${bots[1].state.me.photos[0].url}`);
  if (imgRes.status !== 200 || !/image\/png/.test(imgRes.headers.get('content-type'))) throw new Error('photo not served');
  const photoQs = [];
  const watch = (st) => { const g = st.game; if (g && g.id === 'pubquiz' && g.screen === 'question' && !photoQs.some((x) => x.q === g.question.image)) photoQs.push({ q: g.question.image, owner: g.question.owner, kind: g.question.kind, options: g.question.options }); };
  host.on('state', watch);
  r = await playGame(host, bots, 'pubquiz', { count: 10, categories: ['ourphotos'], chase: false });
  host.off('state', watch);
  if (photoQs.length !== 2) throw new Error(`expected 2 photo questions, got ${photoQs.length}`);
  const baby = photoQs.find((x) => x.kind === 'choice');
  if (!baby || !baby.options.includes('BEX') || baby.owner !== bots[1].state.me.id) throw new Error('baby photo question wrong');
  console.log('Photo round ✓', photoQs.map((x) => `${x.kind}${x.options ? ` [${x.options.join(', ')}]` : ''}`).join(' | '));

  // Character customiser: good values stick, made-up ones are dropped, the body colour follows.
  await emit(host, 'host:action', { type: 'lobby' });
  await sleep(100);
  const okStyle = await emit(bots[0].s, 'player:action', { type: 'style', data: { style: { top: 'hoodie', topCol: '#e63946', hat: 'santa', colour: '#1d4ed8', eyes: 'lasers', extra: '<script>', shoes: 'red' }, replace: true } });
  await sleep(150);
  const meStyle = bots[0].state.me.style || {};
  if (!okStyle.ok || meStyle.top !== 'hoodie' || meStyle.hat !== 'santa' || meStyle.eyes || meStyle.extra || meStyle.shoes || bots[0].state.me.colour !== '#1d4ed8') throw new Error(`style not cleaned: ${JSON.stringify(meStyle)}`);
  const pubStyle = (bots[1].state.players.find((x) => x.id === bots[0].state.me.id) || {}).style || {};
  if (pubStyle.hat !== 'santa') throw new Error('other players do not see the outfit');
  console.log('Customiser ✓', JSON.stringify(meStyle));

  // Head to Head needs 3+: drop to 2 and check it refuses.
  bots[2].s.disconnect(); bots[3].s.disconnect();
  await sleep(150);
  const refuse = await emit(host, 'host:action', { type: 'start', data: { gameId: 'headtohead' } });
  if (!refuse.error) throw new Error('2-player head to head allowed');
  console.log('Min players ✓', refuse.error);

  console.log('\nALL GOOD');
  server.close();
  process.exit(0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
