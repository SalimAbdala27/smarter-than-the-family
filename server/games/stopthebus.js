'use strict';
// Stop the Bus (a.k.a. Name, Place, Animal, Thing).
// A random letter; everyone fills in one answer per category starting with it.
// First to fill every box can STOP THE BUS: everyone else gets 5 seconds.
// Then the categories are checked one at a time (skipping any with nothing to check) and players can 👎 dodgy answers.
// Each category moves on as soon as everyone taps "All good".
// Scoring: unique valid answer 10, shared answer 5, blank / one letter / wrong letter / vetoed 0.
// "Shared" ignores plurals and small typos, so Dogs and dog (or Mancheter and Manchester) count as the same answer.
const { BaseGame, shuffle, clean } = require('./base');
const { norm, lev } = require('../answers');

const CLASSIC = ["Boy's name", "Girl's name", 'Animal', 'Country', 'City or town', 'Food', 'Drink', 'Famous person'];
const POOL = [
  "Boy's name", "Girl's name", 'Animal', 'Country', 'City or town', 'Food', 'Drink', 'Famous person',
  'Football club', 'Band or singer', 'Film', 'TV show', 'Something in a kitchen', 'Brand', 'Job',
  'Colour', 'Sport', 'Car make', 'Fruit or veg', 'Body part', 'Something in a pub', 'Item of clothing',
  'Something in a supermarket', 'Cartoon character', 'Musical instrument', 'Something in a bathroom',
  'Footballer', 'Hobby', 'Dessert', 'Insect or bug', 'Something cold', 'Something you can throw',
  'Excuse for being late', 'Place on holiday', 'Thing in a school', 'Takeaway food',
  // added Dec 2026
  'Song title', 'Rapper', 'Reality TV star', 'Video game', 'App', 'Shop on the high street', 'London Tube station',
  'Celebrity couple', 'Disney character', 'Superhero or villain', 'Pizza topping', 'Sweet or chocolate bar', 'Crisp flavour',
  'Breakfast food', 'Something in a fridge', 'Something in a handbag', 'Something at the beach', 'Something at Christmas',
  'Something that smells', 'Something that is round', 'Something you plug in', 'Something sticky', 'Pet name',
  'Thing you shout', 'Something at a festival', 'Bad first-date move', 'Reason to cancel plans', 'Word your nan says',
  'River', 'Capital city', 'Premier League player', 'Dog breed', 'Cocktail', 'Fictional place',
];
// No Q, U, V, X, Y or Z (too cruel). Easy letters come up more often than awkward ones.
const LETTER_WEIGHTS = { S: 4, B: 4, C: 4, M: 4, P: 4, T: 4, A: 3, D: 3, G: 3, H: 3, L: 3, R: 3, F: 3, E: 2, N: 2, W: 2, K: 2, I: 2, O: 2, J: 1 };
const LETTERS = Object.keys(LETTER_WEIGHTS);
function pickLetter(avoid) {
  const pool = LETTERS.filter((l) => !avoid.has(l));
  const list = pool.length ? pool : LETTERS;
  let r = Math.random() * list.reduce((n, l) => n + LETTER_WEIGHTS[l], 0);
  for (const l of list) { r -= LETTER_WEIGHTS[l]; if (r <= 0) return l; }
  return list[0];
}
const WRITE_MS = 120000;
const STOP_MS = 6000;
// One category at a time. Each ends early once everyone taps "All good".
const CAT_BASE_MS = 15000;
const CAT_PER_PLAYER_MS = 2000;
const CAT_MAX_MS = 30000;
const ALL_DONE_MS = 900; // short pause after the last person taps, so their last 👎 shows
const SCORES_MS = 9000;
const PER_ROUND = 8;

const firstLetter = (s) => norm(s).replace(/^(the|a|an) /, '').charAt(0).toUpperCase();
// A real answer needs at least two letters: "B" on its own doesn't count.
const STOP_SHARE = 0.75;
const longEnough = (s) => norm(s).replace(/^(the|a|an) /, '').replace(/ /g, '').length >= 2;
// For spotting shared answers: no spaces, no plural endings.
const singular = (w) => {
  if (w.length <= 3) return w;
  if (/ies$/.test(w)) return `${w.slice(0, -3)}y`; // berries → berry
  if (/(s|x|z|ch|sh)es$/.test(w)) return w.slice(0, -2); // boxes → box, buses → bus
  if (/[^s]s$/.test(w)) return w.slice(0, -1); // dogs → dog, grapes → grape (not glass)
  return w;
};
const keyOf = (s) => norm(s).replace(/^(the|a|an) /, '').split(' ').map(singular).join('');
const sameAnswer = (a, b) => a === b || (Math.min(a.length, b.length) >= 5 && lev(a, b) <= (Math.min(a.length, b.length) >= 9 ? 2 : 1));

class StopTheBus extends BaseGame {
  static meta = {
    id: 'stopthebus',
    name: 'Stop the Bus',
    tagline: 'Random letter, eight categories, beat the bus. Name, Place, Animal, Thing…',
    minPlayers: 2,
    maxPlayers: 10,
    options: true,
  };

  start() {
    this.rounds = [3, 5].includes(Number(this.options.rounds)) ? Number(this.options.rounds) : 3;
    this.mode = this.options.mode === 'random' ? 'random' : 'classic';
    this.used = new Set();
    this.round = 0;
    this.nextRound();
  }

  nextRound() {
    this.round += 1;
    if (this.round > this.rounds) { this.clearTimer(); this.screen = 'over'; return; }
    this.letter = pickLetter(this.used);
    this.used.add(this.letter);
    this.categories = this.mode === 'classic' ? CLASSIC.slice() : shuffle(POOL).slice(0, PER_ROUND);
    this.answers = {}; // pid → [strings]
    this.players.forEach((p) => { this.answers[p.id] = this.categories.map(() => ''); });
    this.stoppedBy = null;
    this.vetoes = {}; // `${ci}:${pid}` → Set(voterIds)
    this.ci = -1;
    this.screen = 'write';
    this.timer(WRITE_MS, () => this.startReview());
  }

  // You can stop the bus once 75% of the boxes (6 of 8) have a proper answer.
  get needToStop() { return Math.ceil(this.categories.length * STOP_SHARE); }

  filledCount(pid) {
    const a = this.answers[pid] || [];
    return this.categories.filter((_, i) => a[i] && firstLetter(a[i]) === this.letter && longEnough(a[i])).length;
  }

  canStop(pid) { return this.filledCount(pid) >= this.needToStop; }

  // Check the categories one at a time. Categories where nobody has a proper answer are skipped.
  startReview() {
    this.clearTimer();
    this.reviewList = this.categories.map((_, ci) => ci).filter((ci) => this.players.some((p) => ['ok', 'vetoed'].includes(this.status(ci, p.id))));
    this.ri = -1;
    this.nextCategory();
  }

  nextCategory() {
    this.clearTimer();
    this.ri += 1;
    if (this.ri >= this.reviewList.length) return this.scoreRound();
    this.screen = 'review';
    this.ci = this.reviewList[this.ri];
    this.doneChecking = new Set();
    this.timer(Math.min(CAT_MAX_MS, CAT_BASE_MS + CAT_PER_PLAYER_MS * this.players.length), () => this.nextCategory());
    return undefined;
  }

  // Validity for one answer: right letter and not vetoed by more than half of the other players.
  status(ci, pid) {
    const text = (this.answers[pid] || [])[ci] || '';
    if (!text) return 'blank';
    if (firstLetter(text) !== this.letter) return 'wrong-letter';
    if (!longEnough(text)) return 'too-short';
    const v = this.vetoes[`${ci}:${pid}`];
    const others = this.players.filter((p) => p.connected && p.id !== pid).length;
    if (v && v.size > 0 && v.size * 2 > others) return 'vetoed';
    return 'ok';
  }

  categoryResults(ci) {
    const valid = this.players.filter((p) => this.status(ci, p.id) === 'ok');
    // Group answers that are really the same (plurals, small typos).
    const groups = [];
    const groupOf = {};
    valid.forEach((p) => {
      const k = keyOf(this.answers[p.id][ci]);
      let g = groups.find((x) => sameAnswer(x.key, k));
      if (!g) { g = { key: k, n: 0 }; groups.push(g); }
      g.n += 1; groupOf[p.id] = g;
    });
    return this.players.map((p) => {
      const st = this.status(ci, p.id);
      const text = (this.answers[p.id] || [])[ci] || '';
      const shared = st === 'ok' && groupOf[p.id].n > 1;
      return { ...this.pub(p), text, status: st, shared, points: st === 'ok' ? (shared ? 5 : 10) : 0, vetoes: (this.vetoes[`${ci}:${p.id}`] || new Set()).size };
    });
  }

  scoreRound() {
    this.clearTimer();
    this.roundPoints = {};
    this.categories.forEach((_, ci) => this.categoryResults(ci).forEach((r) => {
      this.roundPoints[r.id] = (this.roundPoints[r.id] || 0) + r.points;
      if (r.status === 'vetoed') this.stat(r.id, 'vetoed');
      if (r.status === 'ok' && !r.shared) this.stat(r.id, 'original');
    }));
    if (this.stoppedBy && this.roundPoints[this.stoppedBy] != null) this.roundPoints[this.stoppedBy] += 10; // bonus for stopping the bus
    for (const [pid, pts] of Object.entries(this.roundPoints)) { const p = this.player(pid); if (p) p.score += pts; }
    this.screen = 'roundScores';
    this.timer(SCORES_MS, () => this.nextRound());
  }

  onPlayerAction(p, type, d) {
    if (type === 'fill' && (this.screen === 'write' || this.screen === 'stopping')) {
      const i = Number(d.ci);
      if (!(i >= 0 && i < this.categories.length)) return;
      if (!this.answers[p.id]) this.answers[p.id] = this.categories.map(() => '');
      this.answers[p.id][i] = clean(d.value, 40);
    } else if (type === 'stop' && this.screen === 'write' && this.canStop(p.id)) {
      this.stoppedBy = p.id;
      this.stat(p.id, 'busStops');
      this.screen = 'stopping';
      this.timer(STOP_MS, () => this.startReview());
    } else if (type === 'veto' && this.screen === 'review') {
      const ci = Number(d.ci);
      if (d.pid === p.id || !this.player(d.pid) || ci !== this.ci) return;
      const k = `${ci}:${d.pid}`;
      const set = this.vetoes[k] || (this.vetoes[k] = new Set());
      if (set.has(p.id)) set.delete(p.id); else set.add(p.id);
    } else if (type === 'reviewDone' && this.screen === 'review') {
      this.doneChecking.add(p.id);
      if (!this.stillChecking().length) this.timer(ALL_DONE_MS, () => this.nextCategory());
    }
  }

  reviewCommon() {
    return { ci: this.ci, category: this.categories[this.ci], catN: this.ri + 1, catOf: this.reviewList.length, skipped: this.categories.length - this.reviewList.length };
  }

  // Connected players who haven't tapped "Done checking" yet.
  stillChecking() { return this.players.filter((p) => p.connected !== false && !this.doneChecking.has(p.id)); }

  onHostAction(type) {
    if (type !== 'skip' && type !== 'next') return;
    if (this.screen === 'write') {
      this.screen = 'stopping';
      this.timer(STOP_MS, () => this.startReview());
    } else if (this.screen === 'stopping') this.startReview();
    else if (this.screen === 'review') this.nextCategory();
    else if (this.screen === 'roundScores') this.nextRound();
  }

  hostView() {
    const v = { ...this.common(), round: this.round, rounds: this.rounds, letter: this.letter, categories: this.categories };
    if (this.screen === 'write' || this.screen === 'stopping') {
      v.progress = this.players.map((p) => ({ ...this.pub(p), done: (this.answers[p.id] || []).filter((a, i) => a && firstLetter(a) === this.letter && i < this.categories.length).length, total: this.categories.length }));
      v.stoppedBy = this.pub(this.player(this.stoppedBy));
    }
    if (this.screen === 'review') {
      Object.assign(v, this.reviewCommon());
      v.results = this.categoryResults(this.ci);
      v.checking = this.stillChecking().map((p) => this.pub(p));
      v.checked = this.players.filter((p) => this.doneChecking.has(p.id)).length;
    }
    if (this.screen === 'roundScores') {
      v.roundPoints = this.players.map((p) => ({ ...this.pub(p), points: this.roundPoints[p.id] || 0, stopped: p.id === this.stoppedBy })).sort((a, b) => b.points - a.points);
    }
    if (['roundScores', 'over'].includes(this.screen)) v.scores = this.scoreboard();
    return v;
  }

  playerView(p) {
    const v = { ...this.common(), round: this.round, rounds: this.rounds, letter: this.letter, categories: this.categories };
    if (this.screen === 'write' || this.screen === 'stopping') {
      v.mine = this.answers[p.id] || [];
      v.canStop = this.screen === 'write' && this.canStop(p.id);
      v.needToStop = this.needToStop;
      v.stoppedBy = this.pub(this.player(this.stoppedBy));
    }
    if (this.screen === 'review') {
      Object.assign(v, this.reviewCommon());
      v.results = this.categoryResults(this.ci).map((r) => ({ ...r, myVeto: !!(this.vetoes[`${this.ci}:${r.id}`] && this.vetoes[`${this.ci}:${r.id}`].has(p.id)) }));
      v.myDone = this.doneChecking.has(p.id);
      v.checking = this.stillChecking().filter((x) => x.id !== p.id).map((x) => x.name);
    }
    if (this.screen === 'roundScores') v.myPoints = this.roundPoints[p.id] || 0;
    if (['roundScores', 'over'].includes(this.screen)) v.scores = this.scoreboard();
    return v;
  }
}

module.exports = StopTheBus;
