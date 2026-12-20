'use strict';
const { BaseGame, shuffle, pickFresh, clean } = require('./base');
const PUZZLES = require('../content/saywhat');
const { norm } = require('../answers');

// Say What You See: a picture of a saying is hidden under 9 tiles that come off one at a time.
// Everyone guesses on their phone as often as they like. Scoring: 100 + 100 for every tile still on,
// +200 for being first to get it.
const TILES = 9;
const TILE_MS = 2500;
const EXTRA_MS = 6500; // once the picture is fully showing
const ANSWER_MS = 6500;
const BOARD_MS = 6500;
const MAX_GUESSES = 15;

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
// Loose on filler words and spelling, strict on the actual saying.
const FILLER = new Set(['like', 'as', 'its', 'it', 's', 'is', 'my', 'your', 'you', 'ur', 'u', 'yer', 'to', 'of']);
const squashPhrase = (s) => norm(s).split(' ').filter((w) => w && !FILLER.has(w)).join('');
function phraseMatch(guess, answers) {
  const g = squashPhrase(guess);
  if (g.length < 3) return false;
  return answers.some((a) => {
    const t = squashPhrase(a);
    return g === t || lev(g, t) <= Math.max(1, Math.floor(t.length / 8));
  });
}

class SayWhat extends BaseGame {
  static get meta() {
    return { id: 'saywhat', name: 'Say What You See', tagline: 'A picture of a saying hides under tiles that come off one by one. Guess it early for big points.', minPlayers: 1, maxPlayers: 10 };
  }

  start() {
    this.total = [8, 12].includes(Number(this.options.pictures)) ? Number(this.options.pictures) : 10;
    this.puzzles = pickFresh(PUZZLES.map((p, i) => ({ ...p, id: `sw${i}` })), this.total, this.seen);
    this.total = this.puzzles.length;
    this.qi = -1;
    this.next();
    this.room.update();
  }

  get current() { return this.puzzles[this.qi]; }
  get active() { return this.players.filter((p) => p.connected); }

  next() {
    this.qi += 1;
    if (this.qi >= this.total) { this.clearTimer(); this.screen = 'over'; return; }
    this.order = shuffle([...Array(TILES).keys()]);
    this.started = Date.now();
    this.solved = {}; // pid → { pts, first, tiles }
    this.tries = {};
    this.screen = 'picture';
    this.timer(TILES * TILE_MS + EXTRA_MS, () => this.reveal());
  }

  covered(now = Date.now()) { return Math.max(0, TILES - Math.floor((now - this.started) / TILE_MS)); }

  reveal() {
    this.clearTimer();
    this.active.filter((p) => !this.solved[p.id]).forEach((p) => this.stat(p.id, 'quizWrong'));
    this.screen = 'answer';
    this.timer(ANSWER_MS, () => this.afterAnswer());
  }

  afterAnswer() {
    this.clearTimer();
    if (this.qi + 1 < this.total && (this.qi + 1) % 4 === 0) { this.screen = 'board'; this.timer(BOARD_MS, () => this.next()); } else this.next();
  }

  onPlayerAction(p, type, d) {
    if (type !== 'guess' || this.screen !== 'picture' || this.solved[p.id]) return undefined;
    const text = clean(d.text, 60);
    if (!text) return undefined;
    this.tries[p.id] = (this.tries[p.id] || 0) + 1;
    if (this.tries[p.id] > MAX_GUESSES) return { error: 'Out of guesses for this one!' };
    if (!phraseMatch(text, this.current.a)) return { wrong: true };
    const first = !Object.keys(this.solved).length;
    const tiles = this.covered();
    const pts = 100 + tiles * 100 + (first ? 200 : 0);
    this.solved[p.id] = { pts, first, tiles, at: Date.now() };
    p.score += pts;
    this.stat(p.id, 'quizRight');
    if (first) this.stat(p.id, 'fastest');
    if (this.active.every((x) => this.solved[x.id])) { this.clearTimer(); this.timer(1400, () => this.reveal()); }
    return { right: true, pts };
  }

  onPlayerDisconnect() {
    if (this.screen === 'picture' && this.active.length && this.active.every((x) => this.solved[x.id])) { this.clearTimer(); this.timer(1400, () => this.reveal()); }
  }

  onHostAction(type) {
    if (type !== 'next' && type !== 'skip') return;
    if (this.screen === 'picture') this.reveal();
    else if (this.screen === 'answer') this.afterAnswer();
    else if (this.screen === 'board') { this.clearTimer(); this.next(); }
  }

  view(p) {
    const q = this.current;
    const v = { ...this.common(), n: this.qi + 1, total: this.total };
    if (q && (this.screen === 'picture' || this.screen === 'answer')) {
      v.scene = q.s;
      v.order = this.order;
      v.started = this.started;
      v.tileMs = TILE_MS;
      v.solved = Object.keys(this.solved);
    }
    if (this.screen === 'answer') {
      v.answer = q.a[0];
      v.results = Object.entries(this.solved).map(([pid, s]) => ({ ...this.pub(this.player(pid)), ...s })).filter((x) => x.id).sort((a, b) => b.pts - a.pts);
    }
    if (['board', 'over'].includes(this.screen)) v.scores = this.scoreboard();
    if (p && q) { v.mine = this.solved[p.id] || null; v.tries = this.tries[p.id] || 0; }
    return v;
  }

  hostView() { return this.view(); }
  playerView(p) { return this.view(p); }
}

SayWhat._match = phraseMatch;
SayWhat._puzzles = PUZZLES;
module.exports = SayWhat;
