// Character customiser options. Shared by the phones, the TV and the server (which checks every value).
(function (root) {
  const PALETTE = ['#ff5d73', '#e63946', '#ff8fab', '#ff9e00', '#ffb627', '#f9f871', '#3ddc97', '#6b8e23', '#00f5d4', '#4cc9f0', '#9bf6ff', '#1d4ed8', '#b388ff', '#8d5a3b', '#ffffff', '#2b2b3a'];
  const STYLE = {
    palette: PALETTE,
    fields: [
      { key: 'colour', label: 'Body colour', type: 'colour' },
      { key: 'top', label: 'Top', type: 'pick', options: [['none', 'None', '🚫'], ['tee', 'T-shirt', '👕'], ['hoodie', 'Hoodie', '🧥'], ['tracksuit', 'Tracksuit', '🏃'], ['footy', 'Footy shirt', '⚽'], ['jumper', 'Xmas jumper', '🎄']] },
      { key: 'topCol', label: 'Top colour', type: 'colour', when: (s) => s.top && s.top !== 'none' },
      { key: 'hat', label: 'Hat', type: 'pick', options: [['none', 'None', '🚫'], ['bobble', 'Bobble', '🧶'], ['cap', 'Cap', '🧢'], ['crown', 'Crown', '👑'], ['headphones', 'Headphones', '🎧'], ['tophat', 'Top hat', '🎩'], ['party', 'Party hat', '🥳'], ['santa', 'Santa hat', '🎅']] },
      { key: 'eyes', label: 'Eyewear', type: 'pick', options: [['none', 'None', '🚫'], ['glasses', 'Glasses', '👓'], ['shades', 'Shades', '🕶️'], ['monocle', 'Monocle', '🧐']] },
      { key: 'extra', label: 'Extras', type: 'pick', options: [['none', 'None', '🚫'], ['scarf', 'Scarf', '🧣'], ['bowtie', 'Bow tie', '🎀'], ['chain', 'Gold chain', '📿'], ['cape', 'Cape', '🦸']] },
      { key: 'accCol', label: 'Hat & extras colour', type: 'colour', when: (s) => (s.hat && !['none', 'crown', 'santa'].includes(s.hat)) || (s.extra && !['none', 'chain'].includes(s.extra)) },
      { key: 'shoes', label: 'Shoes', type: 'colour' },
    ],
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  // A tidy random outfit for "Surprise me".
  STYLE.random = () => {
    const s = {};
    STYLE.fields.forEach((f) => { s[f.key] = f.type === 'colour' ? pick(PALETTE) : pick(f.options)[0]; });
    if (Math.random() < 0.35) s.hat = 'none';
    if (Math.random() < 0.5) s.eyes = 'none';
    if (Math.random() < 0.4) s.extra = 'none';
    return s;
  };
  // Keep only known keys with allowed values.
  STYLE.clean = (input) => {
    const out = {};
    if (!input || typeof input !== 'object') return out;
    STYLE.fields.forEach((f) => {
      const v = input[f.key];
      if (typeof v !== 'string') return;
      if (f.type === 'colour' ? PALETTE.includes(v) : f.options.some((o) => o[0] === v)) out[f.key] = v;
    });
    return out;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = STYLE;
  else { root.CW = root.CW || {}; root.CW.STYLE = STYLE; }
}(typeof window !== 'undefined' ? window : globalThis));
