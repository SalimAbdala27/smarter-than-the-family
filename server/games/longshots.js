'use strict';
const { BaseGame, shuffle, pickFresh, clean } = require('./base');
const BANK = [].concat(require('../content/longshots'), require('../content/longshots-football'), require('../content/longshots-culture'));
const { norm, sing, unchat } = require('../answers');

// Longshots: every question has lots of right answers. Any right answer is a goal, but the rarer it is,
// the further out you shoot from, and that distance is your score. Say the same thing as someone
// else in the room and it's a crowded box: half the yards.
const YARDS = [0, 6, 18, 30, 50, 100];
const BANDS = ['', 'Tap-in', 'Edge of the box', 'Long range', 'Halfway line', "Keeper's goal"];
const SHOT_MS = 30000;
const TABLE_MS = 7000;
const OFFLIST_TIER = 3; // an answer the host allows that isn't on our list

function lev(a, b) {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
const slack = (len) => (len <= 4 ? 0 : len <= 7 ? 1 : len <= 12 ? 2 : 3);
const squash = (s) => norm(s).replace(/ /g, '');

// Turn a bank entry into answers with their spellings.
function prepare(entry, i) {
  const answers = Object.entries(entry.a).map(([names, tier]) => {
    const all = names.split('|');
    return { name: all[0], tier, forms: [...new Set(all.map(squash).filter(Boolean))] };
  });
  if (entry.people) {
    // A surname on its own counts if no other answer shares it.
    const last = (a) => norm(a.name).split(' ').slice(-1)[0];
    answers.forEach((a) => {
      const s = last(a);
      if (s.length > 2 && norm(a.name).includes(' ') && answers.filter((b) => last(b) === s).length === 1) a.forms.push(s);
    });
  }
  // plurals don't matter either: "Daleks" = "Dalek"
  answers.forEach((a) => { a.forms = [...new Set([...a.forms, ...a.forms.map((f) => sing(f))])]; });
  return { id: `ls:${entry.q}`, pack: entry.pack, q: entry.q, answers };
}
const QUESTIONS = BANK.map(prepare);

// Best answer for what someone typed: exact spelling first, then the closest small typo.
function match(q, guess) {
  // "I think it's Arsenal" counts as Arsenal; plurals don't matter.
  const raw = norm(guess);
  const gs = [...new Set([raw, unchat(raw)].filter(Boolean).flatMap((t) => [t.replace(/ /g, ''), sing(t).replace(/ /g, '')]))];
  if (!gs.length) return null;
  let best = null;
  for (const g of gs) {
    for (const a of q.answers) {
      for (const f of a.forms) {
        if (f === g) return a;
        if (/^\d+$/.test(f)) continue;
        const d = lev(g, f);
        if (d <= slack(Math.min(f.length, g.length)) && (!best || d < best.d)) best = { a, d };
      }
    }
  }
  return best ? best.a : null;
}

class Longshots extends BaseGame {
  static get meta() {
    return { id: 'longshots', name: 'Longshots', tagline: 'Any right answer scores, but the rarer it is, the further out you shoot from.', minPlayers: 1, maxPlayers: 10 };
  }

  start() {
    const packs = ['football', 'culture'].filter((p) => (this.options.packs || ['football', 'culture']).includes(p));
    const pool = QUESTIONS.filter((q) => packs.includes(q.pack));
    this.total = [7, 10].includes(Number(this.options.shots)) ? Number(this.options.shots) : 7;
    this.questions = pickFresh(pool.length ? pool : QUESTIONS, this.total, this.seen);
    this.total = this.questions.length;
    this.qi = -1;
    this.next();
    this.room.update();
  }

  get current() { return this.questions[this.qi]; }
  get active() { return this.players.filter((p) => p.connected); }

  next() {
    this.qi += 1;
    if (this.qi >= this.total) { this.clearTimer(); this.screen = 'over'; return; }
    this.shots = {}; // pid → { text, answer, at }
    this.result = null;
    this.screen = 'shot';
    this.timer(SHOT_MS, () => this.replay());
  }

  // Work out every shot: tier from the list (or the host's say-so), halved if someone else said the same.
  score() {
    const res = {};
    const counts = {};
    for (const [pid, s] of Object.entries(this.shots)) {
      const key = s.answer ? s.answer.name : s.allowed ? `~${norm(s.text)}` : null;
      if (key) counts[key] = (counts[key] || 0) + 1;
    }
    for (const [pid, s] of Object.entries(this.shots)) {
      const tier = s.answer ? s.answer.tier : s.allowed ? OFFLIST_TIER : 0;
      const key = s.answer ? s.answer.name : s.allowed ? `~${norm(s.text)}` : null;
      const crowded = !!key && counts[key] > 1;
      const yards = tier ? (crowded ? Math.round(YARDS[tier] / 2) : YARDS[tier]) : 0;
      res[pid] = { text: s.text, answer: s.answer ? s.answer.name : null, tier, yards, crowded, allowed: !!s.allowed, band: BANDS[tier] };
    }
    return res;
  }

  replay() {
    this.clearTimer();
    this.result = this.score();
    for (const [pid, r] of Object.entries(this.result)) {
      const p = this.player(pid);
      if (p) p.score += r.yards;
      if (r.tier >= 4) this.stat(pid, 'worldie');
      if (!r.tier) this.stat(pid, 'quizWrong');
    }
    this.active.filter((p) => !this.shots[p.id]).forEach((p) => this.stat(p.id, 'asleep'));
    this.screen = 'replay';
    const n = Object.keys(this.result).length;
    this.timer(5500 + n * 1300, () => this.afterReplay());
  }

  afterReplay() {
    const last = this.qi + 1 >= this.total;
    if (last || (this.qi + 1) % 3 === 0) {
      this.screen = last ? 'over' : 'table';
      if (!last) this.timer(TABLE_MS, () => this.next());
      else this.clearTimer();
    } else this.next();
  }

  onPlayerAction(p, type, d) {
    if (type !== 'shoot' || this.screen !== 'shot' || this.shots[p.id]) return undefined;
    const text = clean(d.text, 50);
    if (!text) return undefined;
    this.shots[p.id] = { text, answer: match(this.current, text), at: Date.now() };
    if (this.active.every((x) => this.shots[x.id])) this.replay();
    return undefined;
  }

  onPlayerDisconnect() {
    if (this.screen === 'shot' && this.active.length && this.active.every((x) => this.shots[x.id])) this.replay();
  }

  onHostAction(type, d) {
    // Host lets through an answer we marked as saved (or takes it back). Off-list answers count as long range.
    if (type === 'toggle' && this.screen === 'replay') {
      const s = this.shots[d.pid];
      if (!s || s.answer) return;
      const before = this.result;
      s.allowed = !s.allowed;
      this.result = this.score();
      for (const pid of Object.keys(this.result)) { const p = this.player(pid); if (p) p.score += this.result[pid].yards - before[pid].yards; }
      this.timer(6000, () => this.afterReplay());
      return;
    }
    if (type !== 'next' && type !== 'skip') return;
    if (this.screen === 'shot') this.replay();
    else if (this.screen === 'replay') this.afterReplay();
    else if (this.screen === 'table') this.next();
  }

  view(p) {
    const q = this.current;
    const v = { ...this.common(), n: this.qi + 1, total: this.total };
    if (q && (this.screen === 'shot' || this.screen === 'replay')) {
      v.question = q.q;
      v.pack = q.pack;
      v.taken = Object.keys(this.shots);
    }
    if (this.screen === 'replay') {
      const rows = Object.entries(this.result).map(([pid, r]) => ({ ...r, player: this.pub(this.player(pid)) })).filter((r) => r.player);
      v.rows = rows.sort((a, b) => a.yards - b.yards || a.player.name.localeCompare(b.player.name));
      const said = new Set(Object.values(this.result).map((r) => r.answer).filter(Boolean));
      // Rare ones nobody went for, to show what was out there.
      const rare = (t) => shuffle(q.answers.filter((a) => a.tier === t && !said.has(a.name)));
      v.missed = [...rare(5), ...rare(4), ...rare(3)].slice(0, 3).map((a) => ({ name: a.name, yards: YARDS[a.tier], band: BANDS[a.tier] }));
      v.count = q.answers.length;
    }
    if (['table', 'over'].includes(this.screen)) v.scores = this.scoreboard();
    if (p && this.screen === 'shot') v.myShot = this.shots[p.id] ? this.shots[p.id].text : null;
    if (p && this.screen === 'replay') v.mine = this.result[p.id] || null;
    return v;
  }

  hostView() { return this.view(); }
  playerView(p) { return this.view(p); }
}

Longshots.YARDS = YARDS;
Longshots._match = match;
Longshots._questions = QUESTIONS;
module.exports = Longshots;
