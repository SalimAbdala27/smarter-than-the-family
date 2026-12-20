/* Cartoon characters. Every player gets one, picked from their id so it never changes mid-game.
   CW.avatar(player, mood)  mood: idle | run | scared | happy | sad | ghost
   A player's look comes from `look` (set by the Shuffle button) or else their id.
   CW.crew(id, mood)        the Final Chase chasers (family | mates | knowalls). mood: stomp | gloat | sulk */
(function () {
  const INK = '#14112b';
  const hash = (s) => String(s || '').split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

  const BODIES = [
    { top: 22, d: 'M50 22 C78 22 88 45 86 66 C84 86 70 92 50 92 C30 92 16 86 14 66 C12 45 22 22 50 22 Z' }, // blob
    { top: 14, d: 'M50 14 C66 14 76 22 76 40 L76 66 C76 84 66 92 50 92 C34 92 24 84 24 66 L24 40 C24 22 34 14 50 14 Z' }, // bean
    { top: 26, d: 'M30 26 L70 26 C78 26 82 30 82 38 L82 80 C82 88 78 92 70 92 L30 92 C22 92 18 88 18 80 L18 38 C18 30 22 26 30 26 Z' }, // box
    { top: 20, d: 'M50 20 C64 20 68 36 70 48 C84 56 88 72 84 82 C80 90 68 92 50 92 C32 92 20 90 16 82 C12 72 16 56 30 48 C32 36 36 20 50 20 Z' }, // pear
  ];
  const GHOST = 'M22 50 C22 28 36 20 50 20 C64 20 78 28 78 50 L78 92 L70 85 L62 92 L54 85 L46 92 L38 85 L30 92 L22 85 Z';
  const HAT_COLOURS = ['#14112b', '#fff8ec', '#ff5d73', '#4cc9f0', '#ffd23f', '#3ddc97'];

  // The characters players can pick. Each adds features on top of the body.
  const KINDS = [
    { id: 'blob', name: 'Blob', emoji: '🫧' }, { id: 'cat', name: 'Cat', emoji: '🐱' }, { id: 'bear', name: 'Bear', emoji: '🐻' },
    { id: 'bunny', name: 'Bunny', emoji: '🐰' }, { id: 'frog', name: 'Frog', emoji: '🐸' }, { id: 'robot', name: 'Robot', emoji: '🤖' },
    { id: 'alien', name: 'Alien', emoji: '👽' }, { id: 'dino', name: 'Dino', emoji: '🦖' }, { id: 'monster', name: 'Monster', emoji: '👹' },
    { id: 'penguin', name: 'Penguin', emoji: '🐧' },
  ];
  const KIND_IDS = KINDS.map((k) => k.id);
  const HATS_OK = ['blob', 'dino', 'penguin']; // the rest have ears, horns or antennae up top
  const S = `stroke="${INK}" stroke-width="3"`;
  // behind: drawn before the body (pokes out around it). front: after the body, before the face. top: after the face.
  function kindParts(kind, c) {
    switch (kind) {
      case 'cat': return { behind: `<path d="M24 40 L28 10 L48 26 Z" fill="${c}" ${S} stroke-linejoin="round"/><path d="M76 40 L72 10 L52 26 Z" fill="${c}" ${S} stroke-linejoin="round"/><path d="M30 30 L31 18 L40 26 Z M70 30 L69 18 L60 26 Z" fill="#ff8fab"/>`,
        top: `<path d="M20 62 L6 58 M20 66 L5 68 M80 62 L94 58 M80 66 L95 68" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M47 60 L53 60 L50 63 Z" fill="#ff8fab" stroke="${INK}" stroke-width="1.5"/>` };
      case 'bear': return { behind: `<circle cx="26" cy="28" r="11" fill="${c}" ${S}/><circle cx="74" cy="28" r="11" fill="${c}" ${S}/><circle cx="26" cy="28" r="5" fill="#000" opacity=".25"/><circle cx="74" cy="28" r="5" fill="#000" opacity=".25"/>`,
        front: '<ellipse cx="50" cy="67" rx="13" ry="10" fill="#fff8ec" opacity=".55"/>', top: `<ellipse cx="50" cy="61" rx="4" ry="3" fill="${INK}"/>` };
      case 'bunny': return { behind: `<ellipse cx="37" cy="10" rx="8" ry="20" fill="${c}" ${S} transform="rotate(-12 37 10)"/><ellipse cx="63" cy="10" rx="8" ry="20" fill="${c}" ${S} transform="rotate(12 63 10)"/><ellipse cx="37" cy="10" rx="3.5" ry="13" fill="#ff8fab" transform="rotate(-12 37 10)"/><ellipse cx="63" cy="10" rx="3.5" ry="13" fill="#ff8fab" transform="rotate(12 63 10)"/>`,
        top: '<rect x="46" y="70" width="8" height="7" rx="2" fill="#fff" stroke="#14112b" stroke-width="1.5"/>' };
      case 'frog': return { behind: `<circle cx="38" cy="30" r="12" fill="${c}" ${S}/><circle cx="62" cy="30" r="12" fill="${c}" ${S}/>`,
        front: '<ellipse cx="50" cy="80" rx="20" ry="7" fill="#fff8ec" opacity=".35"/>', eyesUp: 22 };
      case 'robot': return { behind: `<path d="M50 26 L50 8" stroke="${INK}" stroke-width="3"/><circle cx="50" cy="7" r="5.5" fill="#ff5d73" ${S} class="blink-light"/>`,
        top: `<circle cx="17" cy="60" r="4" fill="#c8c3d8" ${S}/><circle cx="83" cy="60" r="4" fill="#c8c3d8" ${S}/><path d="M40 82 L60 82" stroke="${INK}" stroke-width="2" stroke-dasharray="3 2"/>`, body: 2 };
      case 'alien': return { behind: `<path d="M40 26 L30 4 M60 26 L70 4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="4" r="5" fill="#3ddc97" ${S}/><circle cx="70" cy="4" r="5" fill="#3ddc97" ${S}/>`,
        top: `<circle cx="50" cy="38" r="5.5" fill="#fff" ${S}/><circle cx="50" cy="38.5" r="2.4" fill="${INK}"/>` };
      case 'dino': return { behind: `<path d="M34 28 L40 10 L48 24 Z M48 23 L56 6 L62 24 Z M62 27 L72 12 L76 33 Z" fill="#3ddc97" ${S} stroke-linejoin="round"/><path d="M80 78 Q100 82 97 62 Q92 76 78 70 Z" fill="${c}" ${S} stroke-linejoin="round"/>` };
      case 'monster': return { behind: `<path d="M30 32 Q18 14 26 2 Q34 18 42 26 Z M70 32 Q82 14 74 2 Q66 18 58 26 Z" fill="#fff8ec" ${S} stroke-linejoin="round"/>`,
        top: '<path d="M44 66 L47 73 L50 66 Z M53 66 L56 73 L59 66 Z" fill="#fff" stroke="#14112b" stroke-width="1.5"/>' };
      case 'penguin': return { front: '<ellipse cx="50" cy="70" rx="23" ry="19" fill="#fff8ec"/>', top: `<path d="M44 59 L56 59 L50 66 Z" fill="#ffb347" ${S} stroke-linejoin="round"/>`, feet: '#ffb347' };
      default: return {};
    }
  }

  // What the 3D characters need to match the 2D one.
  function traits(p) {
    const h = Number.isInteger(p.look) ? (p.look * 2654435761) >>> 0 : hash(p.id || p.name);
    const kind = KIND_IDS.includes(p.kind) ? p.kind : KIND_IDS[(h >>> 9) % KIND_IDS.length];
    const parts = kindParts(kind, p.colour);
    const accIndex = HATS_OK.includes(kind) ? (h >>> 3) % ACCESSORIES.length : (((h >>> 3) % 3) === 0 ? ACCESSORIES.length - 1 : 0);
    const base = { kind, body: parts.body != null ? parts.body : h % BODIES.length, acc: accIndex, hat: HAT_COLOURS[(h >>> 6) % HAT_COLOURS.length], glasses: accIndex === ACCESSORIES.length - 1, colour: p.colour };
    const ACC_NAMES = ['none', 'bobble', 'cap', 'crown', 'headphones', 'tophat', 'none'];
    const st = p.style || null;
    if (!st) return { ...base, hatName: ACC_NAMES[accIndex], eyes: base.glasses ? 'glasses' : 'none', top: 'none', extra: 'none', sig: '' };
    // Their own outfit from the customiser.
    const hatName = st.hat || 'none';
    const HAT_ACC = { none: 0, bobble: 1, cap: 2, crown: 3, headphones: 4, tophat: 5, party: 1, santa: 1 };
    const accCol = st.accCol || base.hat;
    return {
      ...base, acc: HAT_ACC[hatName] || 0, hatName, hat: hatName === 'santa' ? '#e63946' : accCol, accCol,
      eyes: st.eyes || 'none', glasses: !!st.eyes && st.eyes !== 'none',
      top: st.top || 'none', topCol: st.topCol || '#4cc9f0', extra: st.extra || 'none', shoes: st.shoes || null,
      sig: JSON.stringify(st),
    };
  }

  const ACCESSORIES = [
    () => '',
    (c) => `<path d="M28 30 Q50 4 72 30 Z" fill="${c}" stroke="${INK}" stroke-width="3"/><rect x="26" y="27" width="48" height="8" rx="4" fill="#fff8ec" stroke="${INK}" stroke-width="3"/><circle cx="50" cy="9" r="6" fill="#fff8ec" stroke="${INK}" stroke-width="3"/>`, // bobble hat
    (c) => `<path d="M28 31 Q50 8 72 31 Z" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M66 29 L90 31 Q88 36 70 35 Z" fill="${c}" stroke="${INK}" stroke-width="3"/>`, // cap
    () => `<path d="M31 30 L34 11 L43 22 L50 6 L57 22 L66 11 L69 30 Z" fill="#ffd23f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`, // crown
    (c) => `<path d="M22 56 Q22 12 50 12 Q78 12 78 56" fill="none" stroke="${INK}" stroke-width="5"/><rect x="14" y="46" width="12" height="20" rx="5" fill="${c}" stroke="${INK}" stroke-width="3"/><rect x="74" y="46" width="12" height="20" rx="5" fill="${c}" stroke="${INK}" stroke-width="3"/>`, // headphones
    () => `<rect x="36" y="2" width="28" height="22" rx="3" fill="${INK}"/><rect x="28" y="22" width="44" height="6" rx="3" fill="${INK}"/><rect x="36" y="16" width="28" height="4" fill="#ff5d73"/>`, // top hat
    () => '', // no hat, but glasses (drawn with the face)
  ];

  function face(mood, glasses) {
    let eyes;
    let mouth;
    if (mood === 'happy') {
      eyes = `<path d="M34 54 Q40 46 46 54" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M54 54 Q60 46 66 54" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
      mouth = `<path d="M38 64 Q50 80 62 64 Z" fill="#7a1f35" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    } else if (mood === 'scared') {
      eyes = `<circle cx="40" cy="52" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="60" cy="52" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="38" cy="52" r="2" fill="${INK}"/><circle cx="58" cy="52" r="2" fill="${INK}"/>`;
      mouth = `<ellipse cx="50" cy="72" rx="6" ry="8" fill="#7a1f35" stroke="${INK}" stroke-width="3"/>`;
    } else if (mood === 'sad') {
      eyes = `<path d="M33 50 Q40 56 47 50" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M53 50 Q60 56 67 50" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M33 44 L45 41 M67 44 L55 41" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
      mouth = `<path d="M42 72 Q50 64 58 72" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="34" cy="60" rx="2.5" ry="4" fill="#7cd3ff" class="tear"/>`;
    } else if (mood === 'ghost') {
      eyes = `<ellipse cx="40" cy="52" rx="4.5" ry="6.5" fill="${INK}"/><ellipse cx="60" cy="52" rx="4.5" ry="6.5" fill="${INK}"/>`;
      mouth = `<ellipse cx="50" cy="69" rx="4" ry="5" fill="${INK}"/>`;
    } else {
      const look = mood === 'run' ? 2.5 : 0;
      eyes = `<circle cx="40" cy="52" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="60" cy="52" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${40 + look}" cy="53" r="3.2" fill="${INK}"/><circle cx="${60 + look}" cy="53" r="3.2" fill="${INK}"/>`;
      mouth = mood === 'run'
        ? `<path d="M42 68 Q50 64 58 68" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`
        : `<path d="M42 66 Q50 74 58 66" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    const cheeks = mood === 'ghost' ? '' : '<circle cx="30" cy="63" r="4.5" fill="#ff8fab" opacity=".55"/><circle cx="70" cy="63" r="4.5" fill="#ff8fab" opacity=".55"/>';
    const specs = !glasses || mood === 'ghost' ? ''
      : glasses === 'monocle' ? `<g fill="none" stroke="#c9a227" stroke-width="3"><circle cx="60" cy="52" r="10"/><path d="M68 58 Q74 70 70 82" stroke-width="1.5"/></g>`
      : glasses === 'shades' ? `<g stroke="${INK}" stroke-width="3"><rect x="29" y="45" width="20" height="13" rx="5" fill="#14112b"/><rect x="51" y="45" width="20" height="13" rx="5" fill="#14112b"/><path d="M49 50 L51 50"/></g><path d="M33 48 L38 48" stroke="#fff" stroke-width="2" opacity=".6"/>`
      : `<g fill="none" stroke="${INK}" stroke-width="3"><circle cx="40" cy="52" r="10"/><circle cx="60" cy="52" r="10"/><path d="M50 52 L50 52"/></g>`;
    return { cheeks, eyes, specs, mouth };
  }
  const faceSvg = (mood, glasses, up = 0) => { const f = face(mood, glasses); return f.cheeks + (up ? `<g transform="translate(0 -${up})">${f.eyes}${f.specs}</g>` : f.eyes + f.specs) + f.mouth; };

  let avClip = 0;
  function avatar(p, mood = 'idle', cls = '') {
    const t = traits(p);
    // 3D version when the 3D layer is loaded (ghosts stay 2D: they're see-through)
    const three = window.CW.three;
    if (three && three.enabled && three.ready && mood !== 'ghost') {
      try { return `<img class="av av3d ${mood} k-${t.kind} ${cls}" src="${three.snapshot(p, mood === 'dance' ? 'idle' : mood)}" alt="${(p.name || '').replace(/"/g, '')}" draggable="false">`; } catch (e) { /* fall back to 2D */ }
    }
    const body = BODIES[t.body];
    const accIndex = t.acc;
    const hat = t.hat;
    const ghost = mood === 'ghost';
    const kp = ghost ? {} : kindParts(t.kind, p.colour);
    const footInk = (!ghost && t.shoes) || kp.feet || INK;
    const clipId = `avc${(avClip += 1)}`;
    const topY = { tee: 72, footy: 72, hoodie: 68, tracksuit: 68, jumper: 68 }[t.top];
    const longSleeve = ['hoodie', 'tracksuit', 'jumper'].includes(t.top);
    const armCol = !ghost && longSleeve ? t.topCol : INK;
    const shift = `translate(0 ${body.top - 22})`;
    const legs = ghost ? '' : `
      <g class="leg l"><rect x="35" y="84" width="9" height="18" rx="4.5" fill="${p.colour}" stroke="${INK}" stroke-width="3"/><ellipse cx="38" cy="104" rx="8" ry="4.5" fill="${footInk}" stroke="${INK}" stroke-width="${kp.feet ? 2 : 0}"/></g>
      <g class="leg r"><rect x="56" y="84" width="9" height="18" rx="4.5" fill="${p.colour}" stroke="${INK}" stroke-width="3"/><ellipse cx="62" cy="104" rx="8" ry="4.5" fill="${footInk}" stroke="${INK}" stroke-width="${kp.feet ? 2 : 0}"/></g>`;
    const arms = ghost ? '' : mood === 'sad'
      ? `<path d="M18 66 L14 84" stroke="${armCol}" stroke-width="5" stroke-linecap="round"/><path d="M82 66 L86 84" stroke="${armCol}" stroke-width="5" stroke-linecap="round"/>`
      : mood === 'happy' || mood === 'scared'
      ? `<path d="M18 60 L6 40" stroke="${armCol}" stroke-width="5" stroke-linecap="round"/><path d="M82 60 L94 40" stroke="${armCol}" stroke-width="5" stroke-linecap="round"/>`
      : `<path class="arm l" d="M18 64 L8 74" stroke="${armCol}" stroke-width="5" stroke-linecap="round"/><path class="arm r" d="M82 64 L92 72" stroke="${armCol}" stroke-width="5" stroke-linecap="round"/>`;
    return `<svg class="av ${mood} k-${t.kind} ${cls}" viewBox="0 -12 100 122" aria-label="${(p.name || '').replace(/"/g, '')}">
      ${legs}${arms}
      <g class="bod">
        ${kp.behind ? `<g transform="${shift}">${kp.behind}</g>` : ''}
        <path d="${ghost ? GHOST : body.d}" fill="${ghost ? '#e9e4ff' : p.colour}" stroke="${INK}" stroke-width="3.5" ${ghost ? 'opacity=".75"' : ''}/>
        ${ghost ? '' : '<ellipse cx="36" cy="38" rx="7" ry="4" fill="#fff" opacity=".35" transform="rotate(-30 36 38)"/>'}
        ${kp.front || ''}
        ${!ghost && topY ? `<clipPath id="${clipId}"><path d="${body.d}"/></clipPath><g clip-path="url(#${clipId})"><rect x="0" y="${topY}" width="100" height="40" fill="${t.topCol}" stroke="${INK}" stroke-width="3"/>${t.top === 'jumper' ? `<rect x="0" y="${topY + 7}" width="100" height="4" fill="#fff"/>` : ''}${t.top === 'footy' ? `<rect x="46" y="${topY}" width="8" height="40" fill="#fff" opacity=".85"/>` : ''}</g><path d="${body.d}" fill="none" stroke="${INK}" stroke-width="3.5"/>` : ''}
        ${!ghost && t.extra === 'scarf' ? `<path d="M24 70 Q50 80 76 70 L76 76 Q50 86 24 76 Z" fill="${t.accCol}" stroke="${INK}" stroke-width="2.5"/><rect x="60" y="74" width="8" height="16" rx="2" fill="${t.accCol}" stroke="${INK}" stroke-width="2.5"/>` : ''}
        ${!ghost && t.extra === 'bowtie' ? `<path d="M50 76 L40 70 L40 82 Z M50 76 L60 70 L60 82 Z" fill="${t.accCol}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="76" r="3" fill="${t.accCol}" stroke="${INK}" stroke-width="2"/>` : ''}
        ${!ghost && t.extra === 'chain' ? '<path d="M34 72 Q50 86 66 72" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-dasharray="2 1.5"/><circle cx="50" cy="80" r="4" fill="#ffd23f" stroke="#14112b" stroke-width="1.5"/>' : ''}
        ${faceSvg(mood, t.eyes && t.eyes !== 'none' ? t.eyes : false, kp.eyesUp ? kp.eyesUp - (body.top - 22) * 0 : 0)}
        ${kp.top || ''}
        ${ghost ? '' : `<g transform="${shift}">${ACCESSORIES[accIndex](hat)}</g>`}
      </g>
    </svg>`;
  }

  // The chasers. Three crews, each a trio drawn on the same three body slots (tall, middle, small):
  //   family   = Dad (flat cap, tache), Mum (curlers, rolling pin), Nan (specs, handbag)
  //   mates    = The Group Chat: backwards cap + phone, bucket hat + shades, beanie + pint
  //   knowalls = The Know-It-Alls: mortarboard + specs, bow tie + book, bun + clipboard
  const K = '#0b0716';
  const CREW_ART = {
    family: {
      colours: ['#3b1a4f', '#561f5e', '#6e3a7a'],
      hat1: `<path d="M24 52 Q72 18 118 52 L120 60 Q72 44 22 60 Z" fill="#5b5048" stroke="${K}" stroke-width="4"/><path d="M110 56 L136 62 L112 66 Z" fill="#5b5048" stroke="${K}" stroke-width="4"/>`,
      face1: `<path d="M50 108 Q60 100 72 106 Q84 100 96 108 Q84 116 72 110 Q60 116 50 108 Z" fill="#1a0c22"/>`,
      hat2: `<circle cx="124" cy="66" r="10" fill="#ff8fab" stroke="${K}" stroke-width="4"/><circle cx="146" cy="56" r="10" fill="#ff8fab" stroke="${K}" stroke-width="4"/><circle cx="168" cy="60" r="10" fill="#ff8fab" stroke="${K}" stroke-width="4"/><circle cx="184" cy="74" r="9" fill="#ff8fab" stroke="${K}" stroke-width="4"/>`,
      prop2: `<rect x="176" y="140" width="62" height="16" rx="8" fill="#c9965f" stroke="${K}" stroke-width="4" transform="rotate(-38 190 150)"/><rect x="226" y="98" width="16" height="8" rx="4" fill="#c9965f" stroke="${K}" stroke-width="3" transform="rotate(-38 234 102)"/>`,
      hat3: `<circle cx="234" cy="114" r="14" fill="#c8c3d8" stroke="${K}" stroke-width="4"/><path d="M200 138 Q234 116 268 138" fill="#c8c3d8" stroke="${K}" stroke-width="4"/>`,
      face3: `<g fill="none" stroke="${K}" stroke-width="3.5"><circle cx="222" cy="160" r="10"/><circle cx="246" cy="160" r="10"/><path d="M232 160 L236 160"/></g>`,
      prop3: `<path d="M262 186 Q276 166 290 186" fill="none" stroke="${K}" stroke-width="4"/><rect x="258" y="186" width="36" height="28" rx="6" fill="#ffd23f" stroke="${K}" stroke-width="4"/>`,
    },
    mates: {
      colours: ['#173a52', '#1d4a3c', '#5a2a1e'],
      hat1: `<path d="M24 54 Q72 18 118 54 L120 62 Q72 46 22 62 Z" fill="#ff5d73" stroke="${K}" stroke-width="4"/><path d="M30 58 L2 64 L28 68 Z" fill="#ff5d73" stroke="${K}" stroke-width="4"/>`,
      prop1: `<rect x="104" y="128" width="26" height="44" rx="5" fill="#14112b" stroke="${K}" stroke-width="4" transform="rotate(14 117 150)"/><rect x="108" y="134" width="18" height="30" rx="3" fill="#7cf0ff" transform="rotate(14 117 150)"/>`,
      hat2: `<path d="M114 84 Q150 34 186 84 Z" fill="#ffd23f" stroke="${K}" stroke-width="4"/><path d="M100 86 Q150 74 200 86 Q150 96 100 86 Z" fill="#ffd23f" stroke="${K}" stroke-width="4"/>`,
      face2: `<rect x="122" y="102" width="26" height="18" rx="6" fill="#0b0716"/><rect x="152" y="102" width="26" height="18" rx="6" fill="#0b0716"/><path d="M148 108 L152 108" stroke="${K}" stroke-width="4"/><path d="M127 106 L134 106" stroke="#fff" stroke-width="2.5" opacity=".6"/><path d="M157 106 L164 106" stroke="#fff" stroke-width="2.5" opacity=".6"/>`,
      hat3: `<path d="M202 140 Q234 96 266 140 Z" fill="#3ddc97" stroke="${K}" stroke-width="4"/><rect x="200" y="134" width="68" height="12" rx="6" fill="#2aa874" stroke="${K}" stroke-width="4"/><circle cx="234" cy="104" r="9" fill="#fff8ec" stroke="${K}" stroke-width="4"/>`,
      prop3: `<path d="M262 170 L292 170 L288 214 L266 214 Z" fill="#f4a62a" stroke="${K}" stroke-width="4"/><path d="M260 164 Q268 156 276 164 Q284 156 294 164 L292 172 L262 172 Z" fill="#fff8ec" stroke="${K}" stroke-width="3"/>`,
    },
    knowalls: {
      colours: ['#1b2a5c', '#24456b', '#3d2b6b'],
      hat1: `<path d="M22 44 L72 26 L122 44 L72 62 Z" fill="#14112b" stroke="${K}" stroke-width="4"/><rect x="48" y="48" width="48" height="12" fill="#14112b"/><path d="M110 46 L118 76" stroke="#ffd23f" stroke-width="4"/><circle cx="118" cy="80" r="5" fill="#ffd23f"/>`,
      face1: `<g fill="none" stroke="${K}" stroke-width="3.5"><circle cx="58" cy="86" r="11"/><circle cx="88" cy="86" r="11"/><path d="M69 86 L77 86"/></g>`,
      hat2: `<path d="M110 92 Q118 58 152 60 Q186 62 190 92 Q160 74 138 82 Q122 86 110 92 Z" fill="#14112b" stroke="${K}" stroke-width="4"/>`,
      face2: `<path d="M134 160 L150 168 L134 176 Z M166 160 L150 168 L166 176 Z" fill="#ff5d73" stroke="${K}" stroke-width="3"/><circle cx="150" cy="168" r="4" fill="#ff5d73" stroke="${K}" stroke-width="3"/>`,
      prop2: `<rect x="182" y="134" width="40" height="30" rx="3" fill="#ff8a5c" stroke="${K}" stroke-width="4" transform="rotate(-18 202 150)"/><path d="M186 142 L216 132" stroke="#fff8ec" stroke-width="3" transform="rotate(-0 0 0)"/>`,
      hat3: `<circle cx="234" cy="112" r="13" fill="#8a4b2a" stroke="${K}" stroke-width="4"/><path d="M200 140 Q234 114 268 140" fill="#8a4b2a" stroke="${K}" stroke-width="4"/>`,
      face3: `<g fill="none" stroke="${K}" stroke-width="3.5"><rect x="211" y="152" width="20" height="16" rx="3"/><rect x="236" y="152" width="20" height="16" rx="3"/><path d="M231 160 L236 160"/></g>`,
      prop3: `<rect x="260" y="172" width="32" height="40" rx="4" fill="#c9965f" stroke="${K}" stroke-width="4"/><rect x="266" y="168" width="20" height="8" rx="2" fill="#9aa0b5" stroke="${K}" stroke-width="3"/><path d="M266 186 L286 186 M266 194 L286 194 M266 202 L280 202" stroke="#fff8ec" stroke-width="3"/>`,
    },
  };

  function crew(id = 'family', mood = 'stomp') {
    const three = window.CW.three;
    if (three && three.enabled && three.ready) {
      try { return `<img class="family family3d ${mood}" src="${three.crew(id, mood)}" alt="The chasers" draggable="false">`; } catch (e) { /* 2D below */ }
    }
    const a = CREW_ART[id] || CREW_ART.family;
    const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="6" fill="#ffd23f"/><circle cx="${x + 1}" cy="${y + 1}" r="2.2" fill="#14112b"/>`;
    const brow = (x, y, flip) => (mood === 'sulk'
      ? `<path d="M${x - 7} ${y + (flip ? 2 : -2)} L${x + 7} ${y + (flip ? -2 : 2)}" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`
      : `<path d="M${x - 7} ${y + (flip ? -3 : 3)} L${x + 7} ${y + (flip ? 3 : -3)}" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`);
    const grin = (x, y, w) => (mood === 'sulk'
      ? `<path d="M${x - w} ${y + 4} Q${x} ${y - 4} ${x + w} ${y + 4}" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`
      : `<path d="M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y} Z" fill="#fff8ec" stroke="${K}" stroke-width="3"/><path d="M${x - w / 2} ${y + 1} L${x - w / 2} ${y + w / 2.4} M${x} ${y + 1} L${x} ${y + w / 2} M${x + w / 2} ${y + 1} L${x + w / 2} ${y + w / 2.4}" stroke="${K}" stroke-width="2"/>`);
    const feet = (x, w) => `<g class="foot l"><rect x="${x}" y="226" width="${w}" height="22" rx="7" fill="${K}"/></g><g class="foot r"><rect x="${x + w + 8}" y="226" width="${w}" height="22" rx="7" fill="${K}"/></g>`;
    const [c1, c2, c3] = a.colours;
    return `<svg class="family ${mood}" viewBox="0 0 300 260">
      <ellipse cx="150" cy="250" rx="140" ry="10" fill="#000" opacity=".35"/>
      <g class="c1">
        ${feet(40, 22)}
        <path d="M30 70 C30 40 50 30 72 30 C94 30 112 40 112 70 L112 210 C112 228 100 234 72 234 C44 234 30 228 30 210 Z" fill="${c1}" stroke="${K}" stroke-width="5"/>
        ${a.hat1 || ''}${eye(58, 86)}${eye(88, 86)}${brow(58, 74, false)}${brow(88, 74, true)}${a.face1 || ''}${grin(72, 122, 14)}
        <g class="prop1">${a.prop1 || ''}</g>
      </g>
      <g class="c2">
        ${feet(124, 20)}
        <path d="M110 100 C110 70 128 62 150 62 C172 62 190 70 190 100 L194 214 C194 230 178 236 150 236 C122 236 106 230 106 214 Z" fill="${c2}" stroke="${K}" stroke-width="5"/>
        ${a.hat2 || ''}${eye(136, 112)}${eye(164, 112)}${brow(136, 100, false)}${brow(164, 100, true)}${a.face2 || ''}${grin(150, 136, 12)}
        <g class="prop2">${a.prop2 || ''}</g>
      </g>
      <g class="c3">
        ${feet(206, 18)}
        <path d="M196 150 C196 128 212 120 234 120 C256 120 272 128 272 150 L276 220 C276 234 262 238 234 238 C206 238 192 234 192 220 Z" fill="${c3}" stroke="${K}" stroke-width="5"/>
        ${a.hat3 || ''}${eye(222, 160)}${eye(246, 160)}${a.face3 || ''}${grin(234, 182, 10)}
        <g class="prop3">${a.prop3 || ''}</g>
      </g>
    </svg>`;
  }

  window.CW.avatar = avatar;
  window.CW.KINDS = KINDS;
  window.CW.traits = traits;
  window.CW.crew = crew;
  window.CW.family = (mood) => crew('family', mood);
}());
