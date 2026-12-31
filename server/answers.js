'use strict';
// Forgiving matcher for typed quiz answers: ignores case, accents, punctuation, "the/a",
// number words, and allows small typos (scaled to answer length).

const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

function norm(s) {
  return String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/).filter(Boolean)
    .map((w) => { const i = NUMS.indexOf(w); return i >= 0 ? String(i) : w; })
    .filter((w, i, a) => !(i === 0 && a.length > 1 && ['the', 'a', 'an'].includes(w)))
    .join(' ');
}

function lev(a, b) {
  if (a === b) return 0;
  const m = a.length; const n = b.length;
  if (!m || !n) return m || n;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

const slack = (len) => (len <= 3 ? 0 : len <= 6 ? 1 : len <= 11 ? 2 : 3);

// Plurals don't matter: "spice girl" = "spice girls", "berry" = "berries".
const singular = (w) => (w.length <= 3 ? w : /ies$/.test(w) ? `${w.slice(0, -3)}y` : /(s|x|z|ch|sh)es$/.test(w) ? w.slice(0, -2) : /[^s]s$/.test(w) ? w.slice(0, -1) : w);
const sing = (t) => t.split(' ').map(singular).join(' ');
// Chatty answers are fine: "I think it's Frozen", "is it Olaf".
const FILLER = /^(i think|i reckon|i guess|i believe|it is|its|it s|is it|maybe|probably|surely|definitely|err|um|uh)\s+/;
const unchat = (g) => { let t = g; for (let i = 0; i < 3; i++) t = t.replace(FILLER, ''); return t.split(' ').length > 1 ? t.replace(/^(the|a|an)\s+/, '') : t; };

function isCorrect(guess, accepted) {
  const g0 = norm(guess);
  if (!g0) return false;
  const variants = [...new Set([g0, unchat(g0)])].filter(Boolean);
  for (const a of accepted) {
    const t = norm(a);
    const ts = t.replace(/ /g, '');
    const numeric = /^\d+$/.test(ts);
    for (const g of variants) {
      const gs = g.replace(/ /g, '');
      if (g === t || gs === ts) return true;
      // Numbers must be exact.
      if (numeric || /^\d+$/.test(gs)) continue;
      if (lev(gs, ts) <= slack(ts.length)) return true;
      const gp = sing(g).replace(/ /g, ''); const tp = sing(t).replace(/ /g, '');
      if (gp === tp || lev(gp, tp) <= slack(tp.length)) return true;
      // Every word of the answer is there, with at most two extra words around it.
      const gw = sing(g).split(' '); const tw = sing(t).split(' ');
      if (tw.join('').length >= 4 && gw.length - tw.length <= 2 && gw.length > tw.length) {
        for (let i = 0; i + tw.length <= gw.length; i++) if (gw.slice(i, i + tw.length).join(' ') === tw.join(' ')) return true;
      }
    }
  }
  return false;
}

module.exports = { isCorrect, norm, lev, sing, unchat };
