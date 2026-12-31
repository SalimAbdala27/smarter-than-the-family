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
const FULL_MS = 30000; // whole-picture mode: time to guess
const MAX_HINTS = 2;
const HINT_COST = 200; // points knocked off for each hint taken
// Hint 1: first letter of each word. Hint 2: every other letter too.
function hintText(answer, level) {
  return answer.split(' ').map((w) => [...w].map((ch, i) => (!/[a-z0-9]/i.test(ch) || i === 0 || (level >= 2 && i % 2 === 0) ? ch.toUpperCase() : '_')).join(' ')).join('   ');
}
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

function difficulty(p) {
  const words = p.a[0].split(' ').length;
  const sum = p.s.some((x) => x.startsWith('t:+ ')) ? -1.5 : 0; // "this + that" pictures are the easiest
  const busy = Math.max(0, p.s.length - 3) * 0.5;
  const wordplay = p.s.some((x) => x.startsWith('t:') && !x.startsWith('t:+ ')) ? 1 : 0; // HEAD over HEELS style
  return words + sum + busy + wordplay + Math.random() * 0.8; // a little shuffle so the order isn't always the same
}

class SayWhat extends BaseGame {
  static get meta() {
    return { id: 'saywhat', name: 'Say What You See', tagline: 'A picture of a saying. Say what you see: the faster you get it, the more points.', minPlayers: 1, maxPlayers: 10 };
  }

  start() {
    this.tiles = !!this.options.tiles;
    this.total = [8, 12].includes(Number(this.options.pictures)) ? Number(this.options.pictures) : 10;
    // Start easy, finish hard: word sums (🌧️ + 🎀) and short answers first, long sayings and busy pictures last.
    this.puzzles = pickFresh(PUZZLES.map((p) => ({ ...p, id: `sw:${p.a[0].toLowerCase()}` })), this.total, this.seen)
      .sort((x, y) => difficulty(x) - difficulty(y));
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
    this.hints = 0;
    this.hintVotes = new Set();
    this.screen = 'picture';
    this.timer(this.tiles ? TILES * TILE_MS + EXTRA_MS : FULL_MS, () => this.reveal());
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

  // Players still guessing who'd like a hint. More than half of them → everyone gets one.
  get guessing() { return this.active.filter((x) => !this.solved[x.id]); }
  hintNeed() { return Math.floor(this.guessing.length / 2) + 1; }
  checkHint() {
    if (this.screen !== 'picture' || this.hints >= MAX_HINTS) return;
    const ids = new Set(this.guessing.map((x) => x.id));
    this.hintVotes = new Set([...this.hintVotes].filter((id) => ids.has(id)));
    if (this.hintVotes.size && this.hintVotes.size >= this.hintNeed()) {
      this.hints += 1;
      this.hintVotes = new Set();
      this.hintAt = Date.now();
    }
  }

  onPlayerAction(p, type, d) {
    if (type === 'hint') {
      if (this.screen !== 'picture' || this.solved[p.id] || this.hints >= MAX_HINTS) return undefined;
      if (this.hintVotes.has(p.id)) this.hintVotes.delete(p.id); else this.hintVotes.add(p.id);
      this.checkHint();
      return undefined;
    }
    if (type !== 'guess' || this.screen !== 'picture' || this.solved[p.id]) return undefined;
    const text = clean(d.text, 60);
    if (!text) return undefined;
    this.tries[p.id] = (this.tries[p.id] || 0) + 1;
    if (this.tries[p.id] > MAX_GUESSES) return { error: 'Out of guesses for this one!' };
    if (!phraseMatch(text, this.current.a)) return { wrong: true };
    const first = !Object.keys(this.solved).length;
    const tiles = this.tiles ? this.covered() : 0;
    const left = Math.max(0, 1 - (Date.now() - this.started) / FULL_MS);
    const base = this.tiles ? 100 + tiles * 100 : 100 + Math.round(left * 80) * 10;
    const pts = Math.max(100, base - this.hints * HINT_COST) + (first ? 200 : 0);
    this.solved[p.id] = { pts, first, tiles, at: Date.now(), secs: Math.max(0.1, Math.round((Date.now() - this.started) / 100) / 10) };
    p.score += pts;
    this.stat(p.id, 'quizRight');
    if (first) this.stat(p.id, 'fastest');
    this.checkHint();
    if (this.active.every((x) => this.solved[x.id])) { this.clearTimer(); this.timer(1400, () => this.reveal()); }
    return { right: true, pts };
  }

  onPlayerDisconnect() {
    this.checkHint();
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
      v.order = this.tiles ? this.order : [];
      v.started = this.started;
      v.tileMs = TILE_MS;
      v.solved = Object.keys(this.solved);
      v.hints = this.hints;
      v.maxHints = MAX_HINTS;
      v.hint = this.hints ? hintText(q.a[0], this.hints) : null;
      v.hintAt = this.hintAt || 0;
      v.hintVotes = this.hintVotes.size;
      v.hintNeed = this.hintNeed();
      v.hintCost = HINT_COST;
    }
    if (this.screen === 'answer') {
      v.answer = q.a[0];
      v.results = Object.entries(this.solved).map(([pid, s]) => ({ ...this.pub(this.player(pid)), ...s })).filter((x) => x.id).sort((a, b) => b.pts - a.pts);
      v.missedBy = this.active.filter((x) => !this.solved[x.id]).map((x) => this.pub(x));
    }
    if (['board', 'over'].includes(this.screen)) v.scores = this.scoreboard();
    if (p && q) { v.mine = this.solved[p.id] || null; v.tries = this.tries[p.id] || 0; v.myHintVote = !!(this.hintVotes && this.hintVotes.has(p.id)); }
    return v;
  }

  hostView() { return this.view(); }
  playerView(p) { return this.view(p); }
}

SayWhat._match = phraseMatch;
SayWhat._puzzles = PUZZLES;
SayWhat._hint = hintText;
module.exports = SayWhat;
