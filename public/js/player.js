/* Phone controller. Joins a room, then shows whatever this player needs to do right now. */
(function () {
  const { esc, $, SHAPES, setNow, runTimers, render, scoreboard } = window.CW;
  const socket = io();
  const main = $('#main');
  const top = $('#top');
  let state = null;
  let joined = false;
  let error = '';
  let lastPhase = '';
  let wakeLock = null;
  window.CW.audio.sfxOn = false; // the TV does the sound; phones buzz and flash instead

  const params = new URLSearchParams(location.search);
  const session = () => JSON.parse(localStorage.getItem('cwPlayer') || 'null');
  const send = (type, data) => new Promise((r) => socket.emit('player:action', { type, data }, r));

  // ---------- join / resume ----------
  socket.on('connect', async () => {
    const s = session();
    if (s && (!params.get('code') || params.get('code').toUpperCase() === s.code)) {
      const r = await new Promise((res) => socket.emit('player:resume', s, res));
      if (r.ok) { joined = true; return; }
    }
    if (!joined) drawJoin();
  });
  socket.on('disconnect', () => { top.innerHTML = '<span class="dim">Reconnecting…</span>'; });
  socket.on('kicked', () => { localStorage.removeItem('cwPlayer'); joined = false; state = null; error = 'You were removed from the room.'; drawJoin(); });

  socket.on('state', (s) => {
    state = s;
    setNow(s.now);
    draw();
  });

  async function keepAwake() {
    try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) { /* not supported */ }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && joined) keepAwake(); });

  function drawJoin() {
    top.innerHTML = '';
    const s = session();
    render(main, `
      <div style="text-align:center;margin:5vh 0 4vh"><div class="logo" style="font-size:2.3em;line-height:1.05">ARE YOU<br><b>SMARTER</b><br>THAN…<b>?</b></div>
      <div class="dim" style="margin-top:10px">Party games for your phone</div></div>
      <div class="stack">
        ${error ? `<div class="err">${esc(error)}</div>` : ''}
        <input class="field" data-key="code" id="code" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ROOM CODE" style="text-align:center;letter-spacing:.3em;font-family:var(--display);text-transform:uppercase" value="${esc(params.get('code') || '')}">
        <input class="field" data-key="name" id="name" maxlength="14" autocomplete="nickname" placeholder="YOUR NAME" style="text-align:center;text-transform:uppercase" value="${esc((s && s.name) || '')}">
        <button class="btn block" id="join">Join</button>
      </div>
      <div class="host-cta">
        <div class="dim">No room code yet?</div>
        <a class="btn ghost block" href="/host">📺 Host a game</a>
        <div class="dim" style="font-size:.8em;margin-top:6px">Open this on the TV or laptop everyone can see. It shows the room code and a QR code for everyone's phones.</div>
        <a class="btn block kids-cta" href="/kids">🎨 Kids' corner: Colour Lab</a>
      </div>`);
    const go = async () => {
      const code = $('#code').value.trim().toUpperCase();
      const name = $('#name').value.trim();
      if (code.length !== 4) { error = 'Room codes are 4 letters'; return drawJoin(); }
      if (!name) { error = 'Pop your name in'; return drawJoin(); }
      $('#join').disabled = true;
      const r = await new Promise((res) => socket.emit('player:join', { code, name }, res));
      if (!r.ok) { error = r.error; $('#join').disabled = false; return drawJoin(); }
      error = '';
      joined = true;
      localStorage.setItem('cwPlayer', JSON.stringify({ code: r.code, token: r.token, name: name.toUpperCase() }));
      history.replaceState(null, '', '/');
      keepAwake();
    };
    $('#join').onclick = go;
    $('#name').onkeydown = (e) => { if (e.key === 'Enter') go(); };
    $('#code').oninput = (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, ''); };
  }

  // ---------- main draw ----------
  function draw() {
    if (!state || !state.me) return;
    const { me } = state;
    const g = state.game;
    top.innerHTML = `<span class="me"><span class="face">${window.CW.avatar(me, 'idle')}</span>${esc(me.name)}${me.isVIP ? ' 👑' : ''}</span>
      <span class="dim" style="font-size:.85em">${state.code}</span><span class="score">${me.score}</span>`;

    window.CW.gid = g ? g.gid : '';
    // Buzz on a new phase so people look down at their phones.
    const phase = g ? `${g.gid}${g.screen}${g.n || (g.chase && g.chase.n) || ''}${g.round || ''}${g.battle ? g.battle.index : ''}${g.ci != null ? `c${g.ci}` : ''}${g.di != null ? `d${g.di}` : ''}${g.turn ? g.turn.id + g.pass : ''}` : 'lobby';
    const newPhase = phase !== lastPhase;
    if (newPhase) { lastPhase = phase; swMsg = ''; if (!reaction(g)) window.CW.buzz(40); }

    let html;
    if (!g) html = lobby();
    else if (g.screen === 'loading') html = wait('✍️', g.loadingLabel || 'Loading…');
    else html = (VIEWS[g.id] && VIEWS[g.id][g.screen] ? VIEWS[g.id][g.screen](g) : wait('👀', 'Look at the big screen'));
    if (g && me.isVIP && g.screen !== 'loading') html += vipControls(g);
    // Never rebuild a screen marked data-keep while it's showing (e.g. the drawing canvas).
    const keep = (html.match(/data-keep="([^"]+)"/) || [])[1];
    if (keep && main.querySelector(`[data-keep="${keep}"]`)) { runTimers(main, g && g.deadline); return; }
    // While someone is typing, don't rebuild the same form (it would close the phone keyboard).
    const inputKeys = (html.match(/data-key="[^"]*"/g) || []).join('|');
    const formKey = `${phase}#${inputKeys}`;
    const typing = document.activeElement && main.contains(document.activeElement) && document.activeElement.tagName === 'INPUT';
    if (typing && inputKeys && formKey === lastFormKey) {
      refreshLive(html);
      runTimers(main, g && g.deadline);
      return;
    }
    lastFormKey = formKey;
    if (g) cz.open = false;
    soloWant = !g && !ph.open;
    render(main, html, phase);
    mountSolo();
    bind(g);
    runTimers(main, g && g.deadline);
  }
  let lastFormKey = '';
  // Say What You See hint box + vote button (refreshed live, even while typing).
  function swHintBlock(g) {
    const hint = g.hint ? `<div class="sw-hint">💡 ${esc(g.hint)}</div>` : '';
    if (g.hints >= g.maxHints) return `${hint}<p class="dim center" style="margin:6px 0 0">That's all the hints!</p>`;
    const label = g.myHintVote ? `💡 You want a hint · ${g.hintVotes}/${g.hintNeed}` : `💡 Ask for a${g.hints ? 'nother' : ''} hint${g.hintVotes ? ` · ${g.hintVotes}/${g.hintNeed}` : ''}`;
    return `${hint}<button class="btn block ghost ${g.myHintVote ? 'on' : ''}" id="swHintBtn" style="margin-top:12px">${label}</button>
      <p class="dim center" style="margin:6px 0 0;font-size:.85em">More than half of you vote and everyone gets one. Each hint costs ${g.hintCost} points.</p>`;
  }
  function bindLive() {
    const hb = $('#swHintBtn');
    if (hb) hb.onclick = () => { window.CW.buzz(20); send('hint'); };
  }
  function refreshLive(html) {
    if (!/data-live=/.test(html)) return;
    const t = document.createElement('template');
    t.innerHTML = html;
    t.content.querySelectorAll('[data-live]').forEach((n) => {
      const cur = main.querySelector(`[data-live="${n.dataset.live}"]`);
      if (cur && cur.innerHTML !== n.innerHTML) { cur.innerHTML = n.innerHTML; bindLive(); }
    });
  }

  // Right, wrong, caught, won: buzz, flash and confetti on your own phone. Returns true if it reacted.
  // Your own 3D character in the lobby: drag to spin, tap to jump.
  let soloWant = false;
  const has3d = () => !!(window.CW.three && window.CW.three.enabled);
  function mountSolo() {
    if (!has3d()) return;
    const st = window.CW.three.stage();
    const slot = main.querySelector('[data-stage="solo"]');
    if (!slot || !soloWant) { st.park(); return; }
    st.mount(slot);
    st.show([state.me], 'solo');
  }
  window.addEventListener('cw3d-ready', () => { if (state) { lastFormKey = ''; draw(); } });
  const meSolo = (cls = '') => (has3d()
    ? `<div class="stage-slot solo-stage ${cls}" data-stage="solo"></div><div class="dim solo-hint">Drag to spin · tap to jump</div>`
    : `<div class="pop" data-a="me-${state.me.look}-${state.me.colour}-${state.me.kind}" style="width:150px;height:165px;margin:0 auto">${window.CW.avatar(state.me, 'happy')}</div>`);

  function reaction(g) {
    if (!g) return false;
    const me = state.me.id;
    let kind = null;
    if (g.id === 'pubquiz' && g.screen === 'reveal' && g.myAnswer != null) kind = g.right ? 'good' : 'bad';
    else if (g.id === 'pubquiz' && g.screen === 'chaseReveal' && g.chase && g.chase.me) {
      const m = g.chase.me;
      if (g.chase.log.caught.includes(me)) kind = 'bad';
      else if (m.status === 'home' && m.moved) kind = 'big';
      else if (m.status === 'running') kind = m.moved ? 'good' : 'bad';
    } else if (g.id === 'stopthebus' && g.screen === 'roundScores') kind = g.myPoints > 0 ? 'good' : null;
    else if (g.id === 'imposter' && g.screen === 'roundResult') kind = g.gained && g.gained[me] > 0 ? 'good' : 'bad';
    else if (g.id === 'doodle' && g.screen === 'pickReveal' && g.myResult) kind = g.myResult;
    else if (g.id === 'longshots' && g.screen === 'replay' && g.mine) kind = g.mine.tier >= 5 ? 'big' : g.mine.tier ? 'good' : 'bad';
    else if (g.id === 'awards' && g.screen === 'award' && g.award.winners.some((w) => w.id === me)) { setTimeout(() => window.CW.feedback('big', main), 2050); return true; }
    else if ((g.screen === 'over' || g.screen === 'results') && g.scores && g.scores[0] && g.scores[0].id === me && g.scores[0].score > 0) kind = 'big';
    if (!kind) return false;
    setTimeout(() => window.CW.feedback(kind, main), 60);
    return true;
  }

  const wait = (icon, text, sub = '') => `<div class="wait"><div><div class="big wobble">${icon}</div><h2 style="margin-top:12px">${esc(text)}</h2>${sub ? `<p class="dim">${sub}</p>` : ''}</div></div>`;
  const meBig = (mood, text, sub = '') => `<div class="wait"><div><div class="me-big ${mood}">${window.CW.avatar(state.me, mood)}</div><h1 style="margin-top:12px">${esc(text)}</h1>${sub ? `<p class="dim">${sub}</p>` : ''}</div></div>`;
  const timer = () => '<div class="timer" data-timer style="margin-bottom:14px"><i></i></div>';

  // ---------- photos for the quiz ----------
  const ph = { open: false, pending: null, kind: 'baby', err: '', busy: false };
  function shrink(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 720 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        let q = 0.82;
        let d = c.toDataURL('image/jpeg', q);
        while (d.length > 560000 && q > 0.4) { q -= 0.12; d = c.toDataURL('image/jpeg', q); }
        resolve(d);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that photo')); };
      img.src = url;
    });
  }
  function photoPanel() {
    const mine = state.me.photos || [];
    return `<div class="row"><h1 class="grow" style="margin:0">📸 Your photos</h1><button class="btn small ghost" data-ph="close">Done</button></div>
      <p class="dim" style="margin-top:4px">They pop up in the Pub Quiz. Nobody sees them till then!</p>
      ${mine.length ? `<div class="ph-list">${mine.map((x) => `<div class="ph-item"><img src="${esc(x.url)}" alt=""><div class="grow"><small>${esc(x.q)}</small><b>${x.kind === 'baby' ? 'You!' : esc(x.answer)}</b></div><button class="veto" data-ph-del="${esc(x.id)}">🗑</button></div>`).join('')}</div>` : ''}
      <div class="card stack ph-form">
        <div class="ph-kinds"><button class="toggle ${ph.kind === 'baby' ? 'on' : ''}" data-ph-kind="baby">👶 Baby photo of me</button><button class="toggle ${ph.kind === 'other' ? 'on' : ''}" data-ph-kind="other">📷 Something else</button></div>
        ${ph.pending ? `<img class="ph-preview" src="${ph.pending}" alt=""><button class="btn small ghost" data-ph="clear">Choose a different one</button>` : '<label class="btn block ghost ph-pick">📁 Choose a photo<input type="file" accept="image/*" id="phFile" hidden></label>'}
        ${ph.kind === 'other' ? `<input class="field" data-key="phq" id="phQ" maxlength="80" placeholder="Question, e.g. Where was this taken?">
          <input class="field" data-key="pha" id="phA" maxlength="60" placeholder="Answer (use / for alternatives)" autocomplete="off">` : '<p class="dim" style="margin:0">Everyone guesses whose baby photo it is. You sit that one out.</p>'}
        ${ph.err ? `<div class="err">${esc(ph.err)}</div>` : ''}
        <button class="btn block" id="phAdd" ${ph.pending && !ph.busy ? '' : 'disabled'}>${ph.busy ? 'Uploading…' : 'Add to the quiz'}</button>
      </div>`;
  }
  const photoButton = () => `<button class="btn block ghost" data-ph="open" style="margin-top:12px">📸 Add photos to the quiz${state.me.photos && state.me.photos.length ? ` (${state.me.photos.length} added)` : ''}</button>`;

  function bindPhotos() {
    main.querySelectorAll('[data-ph]').forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.ph;
      if (a === 'open') ph.open = true;
      if (a === 'close') { ph.open = false; ph.err = ''; }
      if (a === 'clear') ph.pending = null;
      lastFormKey = ''; draw();
    }));
    main.querySelectorAll('[data-ph-kind]').forEach((b) => b.addEventListener('click', () => { ph.kind = b.dataset.phKind; lastFormKey = ''; draw(); }));
    main.querySelectorAll('[data-ph-del]').forEach((b) => b.addEventListener('click', () => send('photo:del', { id: b.dataset.phDel })));
    const file = $('#phFile');
    if (file) file.addEventListener('change', async () => {
      const f = file.files && file.files[0];
      if (!f) return;
      ph.err = '';
      try { ph.pending = await shrink(f); } catch (e) { ph.err = e.message; }
      lastFormKey = ''; draw();
    });
    const add = $('#phAdd');
    if (add) add.addEventListener('click', async () => {
      const q = $('#phQ') ? $('#phQ').value.trim() : '';
      const answer = $('#phA') ? $('#phA').value.trim() : '';
      if (ph.kind === 'other' && !answer) { ph.err = 'Pop the answer in'; lastFormKey = ''; return draw(); }
      ph.busy = true; lastFormKey = ''; draw();
      const r = await send('photo:add', { data: ph.pending, kind: ph.kind, q, answer });
      ph.busy = false;
      if (r && r.error) ph.err = r.error;
      else { ph.pending = null; ph.err = ''; if ($('#phA')) $('#phA').value = ''; window.CW.buzz(30); }
      lastFormKey = ''; draw();
      return undefined;
    });
  }

  // ---------- Doodle Bluff drawing pad ----------
  const pen = { c: 0, w: 10 };
  const dd = { key: null, strokes: [], auto: null };
  let ddErr = '';
  let swMsg = '';
  function bindCanvas(g) {
    const cv = $('#ddCanvas');
    if (!cv) return;
    const key = `${g.gid}-${g.round}`;
    if (dd.key !== key) { dd.key = key; dd.strokes = []; }
    const ctx = cv.getContext('2d');
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const ink = window.CW.INKS;
    const paint = () => {
      ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, 1000, 1000);
      dd.strokes.forEach((st) => {
        ctx.strokeStyle = ink[st.c]; ctx.lineWidth = st.w;
        ctx.beginPath(); ctx.moveTo(st.p[0], st.p[1]);
        if (st.p.length === 2) ctx.lineTo(st.p[0] + 0.1, st.p[1]);
        for (let i = 2; i < st.p.length; i += 2) ctx.lineTo(st.p[i], st.p[i + 1]);
        ctx.stroke();
      });
    };
    paint();
    let cur = null;
    const at = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * 1000), Math.round(((e.clientY - r.top) / r.height) * 1000)]; };
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault(); cv.setPointerCapture(e.pointerId);
      const [x, y] = at(e);
      cur = { c: pen.c, w: pen.w, p: [x, y] };
      dd.strokes.push(cur);
      ctx.strokeStyle = ink[pen.c]; ctx.lineWidth = pen.w;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y); ctx.stroke();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!cur) return;
      const [x, y] = at(e);
      const n = cur.p.length;
      if (Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]) < 5) return;
      ctx.beginPath(); ctx.moveTo(cur.p[n - 2], cur.p[n - 1]); ctx.lineTo(x, y); ctx.stroke();
      cur.p.push(x, y);
    });
    const end = () => { cur = null; };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    main.querySelectorAll('[data-ink]').forEach((b) => b.addEventListener('click', () => {
      pen.c = Number(b.dataset.ink);
      main.querySelectorAll('[data-ink]').forEach((x) => x.classList.toggle('on', x === b));
    }));
    main.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => {
      pen.w = Number(b.dataset.w);
      main.querySelectorAll('[data-w]').forEach((x) => x.classList.toggle('on', x === b));
    }));
    $('#ddUndo').onclick = () => { dd.strokes.pop(); paint(); };
    $('#ddClear').onclick = () => { if (!dd.strokes.length || confirm('Clear your drawing?')) { dd.strokes = []; paint(); } };
    const sendIt = async () => {
      clearTimeout(dd.auto);
      if (!dd.strokes.length) { const er = $('#ddErr'); er.textContent = 'Draw something first!'; er.classList.remove('hidden'); return; }
      $('#ddSend').disabled = true;
      const r = await send('drawing', { s: dd.strokes });
      if (r && r.error) { $('#ddSend').disabled = false; const er = $('#ddErr'); er.textContent = r.error; er.classList.remove('hidden'); }
    };
    $('#ddSend').onclick = sendIt;
    // Send whatever's there just before time runs out.
    clearTimeout(dd.auto);
    if (g.deadline) dd.auto = setTimeout(() => { if (dd.strokes.length && $('#ddCanvas')) sendIt(); }, Math.max(0, g.deadline - window.CW.now() - 1500));
  }

  // ---------- character customiser ----------
  const cz = { open: false };
  // What they're wearing now (their saved style, or the look they were given).
  function currentStyle() {
    if (state.me.style) return { ...state.me.style };
    const t = window.CW.traits(state.me);
    return { colour: state.me.colour, top: 'none', hat: t.hatName || 'none', eyes: t.eyes || 'none', extra: 'none', accCol: window.CW.STYLE.palette.includes(t.hat) ? t.hat : '#e63946', topCol: '#4cc9f0', shoes: '#2b2b3a' };
  }
  function customPanel() {
    const S = window.CW.STYLE;
    const cur = currentStyle();
    const rows = S.fields.filter((f) => !f.when || f.when(cur)).map((f) => `
      <div class="cz-row"><div class="cz-label">${f.label}</div>
        ${f.type === 'colour'
          ? `<div class="cz-swatches">${S.palette.map((c) => `<button class="cz-sw ${cur[f.key] === c ? 'on' : ''}" style="--c:${c}" data-cz="${f.key}" data-v="${c}" aria-label="${c}"></button>`).join('')}</div>`
          : `<div class="cz-chips">${f.options.map(([v, label, em]) => `<button class="cz-chip ${(cur[f.key] || 'none') === v ? 'on' : ''}" data-cz="${f.key}" data-v="${v}"><span>${em}</span>${label}</button>`).join('')}</div>`}
      </div>`).join('');
    return `<div class="row"><h1 class="grow" style="margin:0">🎨 Your character</h1><button class="btn small" data-czp="close">Done</button></div>
      ${meSolo('small')}
      ${kindPicker()}
      <button class="btn block ghost" data-czp="random" style="margin:10px 0 4px">🎲 Surprise me</button>
      <div class="cz">${rows}</div>
      <button class="btn block" data-czp="close" style="margin-top:14px">Done</button>`;
  }
  function bindCustom() {
    main.querySelectorAll('[data-czp]').forEach((b) => b.addEventListener('click', () => {
      window.CW.buzz(15);
      if (b.dataset.czp === 'open') { cz.open = true; window.scrollTo(0, 0); }
      if (b.dataset.czp === 'close') { cz.open = false; window.scrollTo(0, 0); }
      if (b.dataset.czp === 'random') { send('style', { style: window.CW.STYLE.random(), replace: true }); return; }
      lastFormKey = ''; draw();
    }));
    main.querySelectorAll('[data-cz]').forEach((b) => b.addEventListener('click', () => {
      window.CW.buzz(12);
      // optimistic: show the change straight away, the server confirms a moment later
      const next = { ...currentStyle(), [b.dataset.cz]: b.dataset.v };
      state.me.style = next;
      if (b.dataset.cz === 'colour') state.me.colour = b.dataset.v;
      send('style', { style: next, replace: true });
      lastFormKey = ''; draw();
    }));
  }

  function lobby() {
    if (ph.open) return photoPanel();
    if (cz.open) return customPanel();
    const others = state.players.map((p) => `<span class="avatar-chip ${p.connected ? '' : 'off'}" style="font-size:.8em"><span class="pic">${window.CW.avatar(p, 'idle')}</span><span class="nm">${esc(p.name)}</span></span>`).join(' ');
    if (state.me.isVIP) {
      return `<h1>You're the VIP 👑</h1><p class="dim">Pick a game and start when everyone's in.</p>
        <div class="row" style="gap:6px;margin-bottom:8px">${others}</div>
        ${meSolo('small')}
        ${lookButtons()}
        ${photoButton()}
        <div id="picker" style="margin-top:14px">${window.CW.lobby.html(state)}</div>`;
    }
    return `<div class="wait"><div>${meSolo()}${lookButtons()}<h2 style="margin-top:12px">You're in!</h2><p class="dim">This is you. Tonight: are you smarter than <b style="color:var(--yellow)">${esc(state.crew.name)}</b>?</p><p class="dim">Waiting for the VIP to start the game.</p>${photoButton()}</div></div><div class="row" style="gap:6px;justify-content:center">${others}</div>`;
  }

  const kindPicker = () => {
    const mine = window.CW.traits(state.me).kind;
    return `<div class="kind-pick">${window.CW.KINDS.map((k) => `<button class="kind ${k.id === mine ? 'on' : ''}" data-kind="${k.id}" aria-label="${k.name}">
      <span class="pic">${window.CW.avatar({ ...state.me, kind: k.id }, k.id === mine ? 'happy' : 'idle')}</span><small>${k.name}</small></button>`).join('')}</div>`;
  };
  const lookButtons = () => `${kindPicker()}
      <div class="lobby-me"><button class="btn small" data-czp="open">🎨 Customise your character</button></div>`;

  function vipControls(g) {
    const done = g.screen === 'over' || g.screen === 'results';
    return `<div class="vip-ctl row">
      <span class="dim" style="font-size:.8em">VIP controls</span><span class="grow"></span>
      ${g.id === 'storytime' && g.screen === 'results' ? '<button class="btn small" data-ctl="again">Another story</button>' : ''}
      ${done ? '' : '<button class="btn small ghost" data-ctl="next">Skip →</button>'}
      <button class="btn small ghost" data-ctl="lobby">Lobby</button>
    </div>`;
  }

  // A single text box, used by Story Time and Head to Head.
  const writer = (key, label, sub, placeholder, extra = '') => `
    <div class="stack">
      <h2>${esc(label)}</h2>${sub ? `<div class="hint-ex">${esc(sub)}</div>` : ''}
      <input class="field" data-key="${esc(key)}" id="answer" maxlength="${key.startsWith('st') ? 40 : 80}" placeholder="${esc(placeholder)}" autocomplete="off" enterkeyhint="send">
      <button class="btn block" id="submit">Send</button>${extra}
    </div>`;

  const storyText = (parts) => parts.map((p) => {
    if (p.t === 'text') return esc(p.v);
    if (p.t === 'name') return `<span class="nm">${esc(p.v)}</span>`;
    // your own words stand out, so you can enjoy them landing
    const mine = p.by && state.me && p.by.id === state.me.id;
    return `<span class="w ${mine ? 'mine' : ''}" style="background:${p.missed ? '#776f9e' : p.by.colour}">${esc(p.v)}</span>`;
  }).join('');

  // ---------- per-game views ----------
  const VIEWS = {
    storytime: {
      write: (g) => {
        const next = g.tasks.find((t) => !t.filled);
        if (!next) return wait('✅', 'All done!', 'Waiting for everyone else…');
        const done = g.tasks.filter((t) => t.filled).length;
        return `${timer()}<div class="counter" style="text-align:left;margin-bottom:8px">Blank ${done + 1} of ${g.tasks.length}</div>
          ${writer(`st${g.title}${next.i}`, `Give me ${next.hint}`, next.example, 'Type it here…')}`;
      },
      reveal: (g) => `<h1>${esc(g.title)}</h1><p class="dim">Look at the big screen! Your words are the ones with the ⭐.</p><div class="mini-story">${storyText(g.story)}</div>`,
      vote: (g) => `${timer()}<h2>Which was the best word?</h2><p class="dim" style="margin-top:0">You can't vote for your own.</p>
        ${g.options.map((o) => `<button class="opt-btn ${g.myVote === o.i ? 'sel' : ''}" data-vote="${o.i}"><small>${esc(o.hint)}</small>${esc(o.value)}</button>`).join('')}`,
      results: (g) => `<h1>Word of the night</h1>${g.best.map((b) => `<h2 style="color:${b.by.colour}">“${esc(b.value)}” — ${esc(b.by.name)}</h2>`).join('') || '<p class="dim">No votes!</p>'}${scoreboard(g.scores)}`,
    },
    headtohead: {
      write: (g) => {
        const next = g.tasks.find((t) => !t.answered);
        if (!next) return wait('✅', 'Answers in!', 'Waiting for everyone else…');
        const done = g.tasks.filter((t) => t.answered).length;
        return `${timer()}<div class="counter" style="text-align:left;margin-bottom:8px">Prompt ${done + 1} of ${g.tasks.length}</div>
          ${writer(`h2h${g.round}${next.mi}${next.prompt}`, next.prompt, '', 'Be funny…', `<button class="btn ghost block" id="safety" data-mi="${next.mi}">I've got nothing — safety answer (half points)</button>`)}`;
      },
      battle: (g) => {
        if (g.inBattle) return wait('😬', 'Your answer is up!', 'Sit tight while everyone votes.');
        const b = g.battle;
        return `${timer()}<h2>${esc(b.prompt)}</h2><p class="dim" style="margin-top:0">Tap the funnier one</p>
          <div class="vote-ab">
            <button class="${g.myVote === b.a.pid ? 'sel' : ''}" data-pid="${b.a.pid}">${esc(b.a.text)}</button>
            <button class="${g.myVote === b.b.pid ? 'sel' : ''}" data-pid="${b.b.pid}">${esc(b.b.text)}</button>
          </div>`;
      },
      battleResult: () => wait('👀', 'Look at the big screen'),
      scores: (g) => `<h1>Scores</h1>${scoreboard(g.scores)}`,
      finalWrite: (g) => {
        const t = g.tasks[0];
        if (t.answered) return wait('✅', 'Answer in!', 'Waiting for everyone else…');
        return `${timer()}<div class="kicker" style="text-align:left;margin-bottom:8px">FINAL ROUND</div>
          ${writer(`final${t.prompt}`, t.prompt, 'Everyone answers this one. Votes are worth triple.', 'Make it count…', '<button class="btn ghost block" id="safety" data-mi="0">Safety answer (half points)</button>')}`;
      },
      finalVote: (g) => `${timer()}<h2>${esc(g.final.prompt)}</h2><p class="dim" style="margin-top:0">Vote for your favourite (not your own)</p>
        ${g.final.answers.map((a) => `<button class="opt-btn ${g.myVote === a.pid ? 'sel' : ''}" data-pid="${a.pid}">${esc(a.text)}</button>`).join('')}`,
      finalResult: () => wait('👀', 'Look at the big screen'),
      over: (g) => `<h1>Final scores</h1>${scoreboard(g.scores)}`,
    },
    imposter: {
      reveal: (g) => `${timer()}<div class="counter" style="text-align:left">Round ${g.round} of ${g.rounds}</div>
        ${secretCard(g, true)}
        ${g.amReady ? '<p class="center dim">Waiting for everyone else…</p>' : '<button class="btn block" id="impReady" style="margin-top:14px">Got it 👍</button>'}
        <p class="center dim" style="font-size:.85em">Keep your screen hidden from everyone else!</p>`,
      clue: (g) => {
        if (g.myTurn) {
          return `${timer()}<h1>Your turn!</h1>
            <p class="dim" style="margin-top:0">Give a one-word clue. Not too obvious, or the imposter will catch on${g.isImposter ? '. (You\'re the imposter: bluff it!)' : ''}.</p>
            ${secretCard(g, false)}
            <div class="stack" style="margin-top:12px"><input class="field" data-key="impclue${g.round}-${g.pass}" id="impClue" maxlength="30" placeholder="Your clue" autocomplete="off" autocorrect="off" enterkeyhint="send">
            <div class="err hidden" id="impErr">Don't say the actual word!</div>
            <button class="btn block" id="impSend">Send clue</button></div>`;
        }
        return `${timer()}<h2>${esc(g.turn.name)} is giving a clue…</h2>${secretCard(g, false)}${clueList(g)}`;
      },
      discuss: (g) => `${timer()}<h1>Discuss! 🗣️</h1><p class="dim" style="margin-top:0">Who's the imposter? Argue it out, then vote.</p>${secretCard(g, false)}${clueList(g)}`,
      vote: (g) => `${timer()}<h1>Who's the imposter?</h1>
        ${g.table.filter((p) => p.id !== state.me.id).map((p) => `
          <button class="opt-btn ${g.myVote === p.id ? 'sel' : ''}" data-pid="${p.id}"><small>${esc(p.clues.join(' · ') || 'no clue')}</small>${esc(p.name)}</button>`).join('')}`,
      votereveal: () => wait('👀', 'Look at the big screen'),
      guess: (g) => (g.isImposter
        ? `${timer()}<h1>You've been caught!</h1><p>Guess the secret word to steal the round. Category: <b>${esc(g.category)}</b></p>
          <div class="stack"><input class="field" data-key="impguess${g.round}" id="impGuess" maxlength="40" placeholder="The word was…" autocomplete="off" enterkeyhint="send">
          <button class="btn block pink" id="impGuessBtn">Lock in my guess</button></div>
          <h2 style="margin-top:16px">Everyone's clues</h2><p class="dim" style="margin-top:0">These were all hints about the word…</p>
          <div class="imp-clues-big">${g.table.filter((p) => p.id !== state.me.id && p.clues.length).map((p) => `<div class="cl"><span class="who" style="color:${p.colour}">${esc(p.name)}</span>${p.clues.map((c) => `<b>${esc(c)}</b>`).join('')}</div>`).join('') || '<p class="dim">Nobody gave a clue!</p>'}</div>`
        : wait('😬', `${esc(g.imposter.name)} is guessing the word…`, 'Fingers crossed they get it wrong')),
      roundResult: (g) => `<h1>${{ escaped: g.imposter.id === state.me.id ? 'You got away with it! 😈' : 'The imposter escaped!', stole: g.imposter.id === state.me.id ? 'You stole it! 🎯' : 'They guessed the word!', caught: g.imposter.id === state.me.id ? 'Caught! 👻' : 'Imposter caught! 🎉' }[g.outcome]}</h1>
        <p>The word was <b>${esc(g.word)}</b>. The imposter was <b>${esc(g.imposter.name)}</b>.${g.gained[state.me.id] ? ` You got <b>+${g.gained[state.me.id]}</b>.` : ''}</p>${scoreboard(g.scores)}`,
      over: (g) => `<h1>Final scores</h1>${scoreboard(g.scores)}`,
    },
    stopthebus: {
      write: (g) => stbForm(g),
      stopping: (g) => stbForm(g),
      review: (g) => `${timer()}<div class="counter" style="text-align:left">Letter <b>${esc(g.letter)}</b> · all ${g.categories.length} categories</div>
        <h1>Check the answers</h1><p class="dim" style="margin-top:0">Tap 👎 on any answer you don't accept, then tap <b>Done checking</b>. It moves on when everyone's done.</p>
        ${g.review.map((cat) => `<div class="stb-cat"><div class="stb-cat-h">${esc(cat.category)}</div>
          ${cat.results.filter((r) => r.status !== 'blank').map((r) => `
          <div class="stb-row ${r.status}">
            <span class="dot" style="background:${r.colour}"></span>
            <span class="grow"><b>${esc(r.name)}</b> ${esc(r.text)}${r.status === 'too-short' ? ' <span class="dim">(one letter)</span>' : ''}${r.status === 'wrong-letter' ? ' <span class="dim">(wrong letter)</span>' : ''}</span>
            ${r.id === state.me.id ? `<span class="dim">you${r.vetoes ? ` · 👎${r.vetoes}` : ''}</span>` : r.status !== 'wrong-letter' && r.status !== 'too-short' ? `<button class="veto ${r.myVeto ? 'on' : ''}" data-veto="${r.id}" data-vci="${cat.ci}">👎${r.vetoes ? ` ${r.vetoes}` : ''}</button>` : ''}
          </div>`).join('') || '<div class="dim" style="padding:4px 2px">Nobody put anything</div>'}</div>`).join('')}
        <div class="stb-done-bar">${g.myDone
    ? `<div class="stb-done-wait">✅ Done! ${g.checking.length ? `Waiting for ${esc(g.checking.join(', '))}` : 'Moving on…'}<br><span class="dim">You can still tap 👎 until it moves on</span></div>`
    : '<button class="btn block" data-me="reviewDone">✅ Done checking</button>'}</div>`,
      roundScores: (g) => `<h1>+${g.myPoints} this round</h1>${scoreboard(g.scores)}`,
      over: (g) => `<h1>Final scores</h1>${scoreboard(g.scores)}`,
    },
    doodle: {
      draw: (g) => {
        if (!g.prompt) return wait('👀', 'Look at the big screen', 'You joined mid-round. You\'ll get a drawing next round.');
        if (g.myDrawn) return wait('🎨', 'Masterpiece sent!', 'Waiting for the other artists…');
        const ink = window.CW.INKS;
        return `<div data-keep="dd-${g.gid}-${g.round}" class="dd-draw">${timer()}
          <div class="dd-prompt"><small>Draw this. Keep it secret!</small><b>${esc(g.prompt)}</b></div>
          <div class="dd-canvas-wrap"><canvas id="ddCanvas" width="1000" height="1000"></canvas></div>
          <div class="dd-inks">${ink.map((c, i) => `<button class="dd-ink ${i === pen.c ? 'on' : ''}" data-ink="${i}" style="background:${c}" aria-label="colour ${i + 1}"></button>`).join('')}</div>
          <div class="dd-tools">
            <button class="toggle ${pen.w === 10 ? 'on' : ''}" data-w="10">✏️ Thin</button><button class="toggle ${pen.w === 30 ? 'on' : ''}" data-w="30">🖌️ Thick</button>
            <button class="toggle" id="ddUndo">↩️ Undo</button><button class="toggle" id="ddClear">🗑️</button></div>
          <div class="err hidden" id="ddErr"></div>
          <button class="btn block" id="ddSend">Send my masterpiece</button></div>`;
      },
      lie: (g) => {
        if (g.isArtist) return wait('🎨', "That's yours!", 'Everyone is writing fake titles for it. Keep a straight face.');
        if (g.myLie) return wait('🤥', 'Fake title in!', `“${esc(g.myLie)}”`);
        return `${timer()}<div class="dd-mini">${window.CW.drawingSvg(g.drawing)}</div>
          <h2>Write a fake title</h2><p class="dim" style="margin-top:0">Something people might believe ${esc(g.artist.name)} was trying to draw.</p>
          <div class="stack"><input class="field" data-key="lie${g.gid}${g.round}-${g.di}" id="ddLie" maxlength="45" placeholder="e.g. A pigeon at a wedding" autocomplete="off" enterkeyhint="send">
          <div class="err ${ddErr ? '' : 'hidden'}" id="ddErr">${esc(ddErr)}</div>
          <button class="btn block" id="ddLieBtn">Send fake title</button></div>`;
      },
      pick: (g) => {
        if (g.isArtist) return wait('😬', 'Which will they pick?', 'You get +500 for everyone who spots the real title.');
        if (g.myPick) return wait('🔒', 'Locked in', 'Fingers crossed…');
        return `${timer()}<div class="dd-mini small">${window.CW.drawingSvg(g.drawing)}</div><h2>Which is the real title?</h2>
          ${g.options.map((o) => `<button class="opt-btn" data-ddpick="${o.id}" ${o.mine ? 'disabled style="opacity:.4"' : ''}>${o.mine ? '<small>your fake one</small>' : ''}${esc(o.text)}</button>`).join('')}`;
      },
      pickReveal: (g) => {
        if (g.isArtist) return meBig('happy', g.myGain ? `+${g.myGain} for your drawing` : 'Nobody got it!', `It was: <b>${esc(g.prompt)}</b>`);
        if (g.myResult === 'good') return meBig('happy', `You spotted it! +${g.myGain}`, `It was: <b>${esc(g.prompt)}</b>`);
        if (g.myResult === 'bad') return meBig('sad', `Fooled!${g.myGain ? ` (still +${g.myGain})` : ''}`, `It was: <b>${esc(g.prompt)}</b>`);
        return wait('👀', 'Look at the big screen');
      },
      scores: (g) => `<h1>Scores</h1>${scoreboard(g.scores)}`,
      over: (g) => `<h1>Final scores</h1>${scoreboard(g.scores)}`,
    },
    awards: {
      intro: () => wait('🏆', 'Awards time!', 'Look at the big screen'),
      award: (g) => `<div class="wait"><div><div class="big">${g.award.emoji}</div><h1 style="margin-top:12px">${esc(g.award.title)}</h1><p class="dim">Look at the big screen…</p>${g.mine.length ? `<p>Your awards: <b>${g.mine.map(esc).join(', ')}</b></p>` : ''}</div></div>`,
      finale: (g) => `<h1>Tonight's awards</h1>${g.all.map((a) => `<div class="opt-btn ${a.winners.some((w) => w.id === state.me.id) ? 'sel' : ''}"><small>${esc(a.line)}</small>${a.emoji} ${esc(a.title)}: ${a.winners.map((w) => esc(w.name)).join(' & ')}</div>`).join('')}`,
    },
    saywhat: {
      picture: (g) => {
        if (g.mine) return meBig('happy', `Got it! +${g.mine.pts}`, g.mine.first ? '⚡ First to get it!' : 'Watch the others squirm…');
        return `${timer()}<div class="kicker" style="text-align:left">PICTURE ${g.n} OF ${g.total}</div>
          <h2 style="margin:4px 0 6px">What's the saying? 🖼️</h2>
          <p class="dim" style="margin-top:0">Look at the TV and type the saying. The faster you get it, the more points. Guess as often as you like.</p>
          <div class="stack"><input class="field" data-key="sw${g.gid}-${g.n}" id="swGuess" maxlength="60" placeholder="e.g. Two peas in a pod" autocomplete="off" autocapitalize="sentences" enterkeyhint="send">
          <div class="err ${swMsg ? '' : 'hidden'}" id="swMsg">${esc(swMsg)}</div>
          <button class="btn block" id="swBtn">Guess</button></div>
          <div data-live="swHint">${swHintBlock(g)}</div>`;
      },
      answer: (g) => (g.mine ? meBig('happy', `You got it! +${g.mine.pts}`, `“${esc(g.answer)}”`) : meBig('sad', 'Not this time', `It was: “${esc(g.answer)}”`)),
      board: (g) => `<h1>Scores</h1>${scoreboard(g.scores)}`,
      over: (g) => `<h1>Final scores</h1>${scoreboard(g.scores)}`,
    },
    longshots: {
      shot: (g) => {
        if (g.myShot) return wait('⚽', 'Shot taken!', `“${esc(g.myShot)}”`);
        return `${timer()}<div class="kicker" style="text-align:left">SHOT ${g.n} OF ${g.total}</div>
          <div class="ls-q">${esc(g.question)}</div>
          <div class="stack"><input class="field" data-key="ls${g.gid}-${g.n}" id="lsShot" maxlength="50" placeholder="Your answer…" autocomplete="off" autocapitalize="words" enterkeyhint="go">
          <button class="btn block" id="lsShoot">Shoot ⚽</button></div>
          <p class="ls-hint">Any right answer scores. The rarer it is, the more yards you get. Same answer as someone else? Crowded box, half the yards.</p>`;
      },
      replay: (g) => {
        const m = g.mine;
        if (!m) return wait('😴', 'No shot!', 'You got slide-tackled');
        if (m.tier) return meBig('happy', `GOAL! ${m.yards} yards`, `${esc(m.band)}${m.crowded ? ' · someone said it too, so half' : ''}`);
        return meBig('sad', 'SAVED!', `“${esc(m.text)}” isn't on our list. The host can allow it on the TV.`);
      },
      table: (g) => `<h1>The table</h1>${scoreboard(g.scores)}`,
      over: (g) => `<h1>Final table</h1>${scoreboard(g.scores)}`,
    },
    pubquiz: {
      question: (g) => {
        const q = g.question;
        if (g.isMine) return wait('🤫', "It's your photo!", 'Sit this one out and watch everyone else squirm');
        const media = q.image ? `<div class="center"><img class="quiz-img" src="${esc(q.image)}" alt=""></div>` : q.emoji ? `<div class="emoji-q center">${esc(q.emoji)}</div>` : '';
        if (q.kind === 'typed') {
          if (g.myAnswer != null) return wait('🔒', 'Locked in', `You said: “${esc(g.myAnswer)}”`);
          return `${timer()}<div class="counter" style="text-align:left">Q${g.n} of ${g.of}</div><h2>${esc(q.q)}</h2>${media}
            <div class="stack"><input class="field" data-key="quiz${g.n}" id="answer" maxlength="60" placeholder="Type your answer" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send">
            <button class="btn block" id="submitQuiz">Lock it in</button></div>`;
        }
        const mine = g.myAnswer;
        return `${timer()}<div class="counter" style="text-align:left">Q${g.n} of ${g.of} · ${mine == null ? 'answer on here' : 'locked in'}</div>
          <div class="hint-ex" style="margin:0 0 10px;color:var(--ink)">${esc(q.q)}</div>
          <div class="quiz-btns">${q.options.map((o, i) => `
            <button class="ans-${i} ${mine == null ? '' : (mine === i ? 'mine' : 'faded')}" data-choice="${i}" ${mine == null ? '' : 'disabled'}><span class="sh">${SHAPES[i]}</span>${esc(o)}</button>`).join('')}
          </div>`;
      },
      reveal: (g) => {
        if (g.isMine) return wait('📸', 'That was your photo!', `The answer: ${esc(g.answer)}`);
        if (g.myAnswer == null) return meBig('sad', 'Too slow!', `It was: ${esc(g.answer)}`);
        return g.right ? meBig('happy', `Correct! +${g.gained}`, `It was: ${esc(g.answer)}`) : meBig('sad', 'Wrong!', `It was: ${esc(g.answer)}`);
      },
      board: (g) => `<h1>Leaderboard</h1>${scoreboard(g.scores)}`,
      chaseIntro: (g) => {
        const m = g.chase.me;
        return `<h1>The Final Chase</h1>
          ${meCard(m, 'scared', `You start <b>${m.start} step${m.start === 1 ? '' : 's'}</b> ahead of ${esc(state.crew.name)}.`)}
          <p>Right answers move you towards HOME, and the fastest right answer moves 2. Get caught and you're out. First one home wins <b>+2000</b>.</p>
          ${roadMini(g.chase)}`;
      },
      chaseQ: (g) => {
        const c = g.chase;
        if (!c.question) return `${statusCard(c.me)}${roadMini(c)}`;
        const mine = c.myAnswer;
        return `${timer()}<div class="counter" style="text-align:left">Chase Q${c.n} · ${esc(state.crew.name)}: <b>${c.me.gap}</b> step${c.me.gap === 1 ? '' : 's'} behind${c.me.gap <= 1 ? ' 😱' : ''}</div>
          <div class="hint-ex" style="margin:0 0 10px;color:var(--ink)">${esc(c.question.q)}</div>
          <div class="quiz-btns">${c.question.options.map((o, i) => `
            <button class="ans-${i} ${mine == null ? '' : (mine === i ? 'mine' : 'faded')}" data-choice="${i}" ${mine == null ? '' : 'disabled'}><span class="sh">${SHAPES[i]}</span>${esc(o)}</button>`).join('')}</div>`;
      },
      chaseReveal: (g) => {
        const c = g.chase;
        const m = c.me;
        if (!m) return wait('👀', 'Look at the big screen');
        const sub = `It was: <b>${esc(c.answer)}</b><br>${esc(state.crew.name)} ${c.log.familyRight ? 'got it right 😈' : 'got it wrong 😤'}`;
        let card;
        if (c.log.caught.includes(state.me.id)) card = meCard(m, 'ghost', `<b style="font-size:1.4em;color:var(--pink)">CAUGHT!</b><br>${sub}`);
        else if (m.status === 'home' && m.moved) card = meCard(m, 'happy', `<b style="font-size:1.4em;color:var(--yellow)">${m.order === 0 ? 'FIRST HOME!' : 'HOME!'}</b><br>${sub}`);
        else if (m.status !== 'running') return `${statusCard(m)}${roadMini(c)}`;
        else card = meCard(m, m.moved ? 'run' : 'scared', `<b style="font-size:1.3em">${m.moved ? `Right! +${m.moved} step${m.moved > 1 ? 's' : ''}` : 'Wrong. You stay put.'}</b><br>${sub}`);
        return card + roadMini(c);
      },
      over: (g) => `${g.chase && g.chase.me ? `<h2>${{ home: g.chase.me.order === 0 ? '🏠 First home! +2000' : '🏠 Escaped! +1000', survived: '😅 Survived! +500', caught: `😱 Caught by ${esc(state.crew.name)}` }[g.chase.me.status] || ''}</h2>` : ''}<h1>Final scores</h1>${scoreboard(g.scores)}`,
    },
  };

  // The secret word, hidden until tapped so people sitting next to you can't see it.
  let peekRound = null;
  function secretCard(g, big) {
    const open = peekRound === `${g.round}`;
    const inner = g.isImposter
      ? `<div class="imp-you">🤫 You're the IMPOSTER</div><div>Category: <b>${esc(g.category)}</b></div><div class="dim" style="font-size:.85em">Blend in. Don't get caught!</div>`
      : `<div class="dim">Category: ${esc(g.category)}</div><div class="imp-secret">${esc(g.word)}</div>`;
    return `<button class="secret-card ${big ? 'big' : ''} ${open ? 'open' : ''}" id="peek">
      ${open ? inner : `<div class="imp-you">👀 Tap to see ${big ? 'your secret word' : 'your word'}</div><div class="dim" style="font-size:.85em">Make sure nobody's looking</div>`}
    </button>`;
  }
  const clueList = (g) => `<div class="imp-list">${g.table.map((p) => `<div><b>${esc(p.name)}</b><span>${p.clues.length ? esc(p.clues.join(' · ')) : '…'}</span></div>`).join('')}</div>`;

  function stbForm(g) {
    const stopping = g.screen === 'stopping';
    return `${timer()}
      <div class="stb-top"><div class="stb-letter onphone">${esc(g.letter)}</div>
        <div class="grow"><b>Round ${g.round} of ${g.rounds}</b><br><span class="dim">Everything must start with ${esc(g.letter)}</span></div></div>
      ${stopping ? `<div class="err" style="margin:8px 0">🚌 ${g.stoppedBy ? `${esc(g.stoppedBy.name)} stopped the bus!` : 'Time!'} Quick, finish up! <span data-secs></span>s</div>` : ''}
      <div class="stb-form">${g.categories.map((c, i) => `
        <label><span>${esc(c)}</span><input class="field" data-key="stb${g.round}-${i}" data-ci="${i}" maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(g.mine[i] || '')}" placeholder="${esc(g.letter)}…"></label>`).join('')}
      </div>
      ${stopping ? '' : `<button class="btn block pink stb-stop" id="stopBus" ${g.canStop ? '' : 'disabled'}>🚌 STOP THE BUS!</button>
      <p class="dim center" style="font-size:.8em" id="stopHint">Fill ${g.needToStop || g.categories.length} of the ${g.categories.length} boxes to stop the bus (+10 bonus)</p>`}`;
  }

  function meCard(m, mood, html) {
    return `<div class="me-card"><div class="pic">${window.CW.avatar(state.me, mood)}</div><div>${html}</div></div>`;
  }

  function statusCard(m) {
    if (!m) return wait('👀', 'Look at the big screen');
    if (m.status === 'caught') return meCard(m, 'ghost', '<b>You got caught 👻</b><br>Watch the others run for it on the big screen!');
    if (m.status === 'home') return meCard(m, 'happy', '<b>You escaped! 🏠</b><br>Watch the others run for it on the big screen!');
    return wait('👀', 'Look at the big screen');
  }

  // A tiny version of the TV street: everyone's characters and The Family.
  function roadMini(c) {
    const t = c.track;
    const x = (i) => 6 + (i * 80) / t.length;
    return `<div class="road-mini">
      <span class="door">🚪</span>
      <span class="fam" style="left:${x(t.family) + 3}%">${window.CW.crew(state.crew.id, 'stomp')}</span>
      ${t.runners.map((r) => `<span class="m" style="left:${r.status === 'home' ? 94 : x(r.pos)}%;${r.id === state.me.id ? 'z-index:3;transform:translateX(-50%) scale(1.25)' : 'opacity:.8'}">${window.CW.avatar(r, r.status === 'caught' ? 'ghost' : r.status === 'home' ? 'happy' : 'idle')}</span>`).join('')}
    </div>`;
  }

  // ---------- events ----------
  function bind(g) {
    bindPhotos();
    bindCustom();
    main.querySelectorAll('[data-me]').forEach((b) => b.addEventListener('click', () => { window.CW.buzz(15); send(b.dataset.me); }));
    main.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => { window.CW.buzz(15); send('kind', { kind: b.dataset.kind }); }));
    const kp = main.querySelector('.kind-pick .on');
    if (kp) { const row = kp.parentElement; row.scrollLeft = kp.offsetLeft - row.clientWidth / 2 + kp.offsetWidth / 2; }
    if (!g) {
      const picker = $('#picker');
      if (picker) window.CW.lobby.bind(picker, async (type, data) => { const r = await send(`ctl:${type}`, data); if (r && r.error) alert(r.error); }, draw);
      return;
    }
    const input = $('#answer');
    const submitText = (type, payload) => { const v = input.value.trim(); if (!v) return input.focus(); send(type, payload(v)); input.value = ''; };
    const sub = $('#submit');
    if (sub && input) {
      const go = () => {
        if (g.id === 'storytime') { const t = g.tasks.find((x) => !x.filled); submitText('fill', (v) => ({ i: t.i, value: v })); }
        else if (g.screen === 'finalWrite') submitText('answer', (v) => ({ mi: 0, value: v }));
        else { const t = g.tasks.find((x) => !x.answered); submitText('answer', (v) => ({ mi: t.mi, value: v })); }
      };
      sub.onclick = go;
      input.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    }
    const quizBtn = $('#submitQuiz');
    if (quizBtn && input) {
      const go = () => submitText('answer', (v) => ({ text: v }));
      quizBtn.onclick = go;
      input.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    }
    // Stop the Bus: save answers as they type, light up STOP once enough boxes (6 of 8) have a proper answer.
    const stbInputs = main.querySelectorAll('input[data-ci]');
    if (stbInputs.length) {
      const timers = {};
      // right letter, and more than a single letter
      const letterOk = (v) => window.CW.firstLetter(v) === g.letter && v.replace(/^(the|a|an)\s+/i, '').replace(/[^a-z0-9]/gi, '').length >= 2;
      const refreshStop = () => {
        const btn = $('#stopBus');
        const need = g.needToStop || stbInputs.length;
        const done = [...stbInputs].filter((x) => letterOk(x.value)).length;
        if (btn) btn.disabled = done < need;
        const hint = $('#stopHint');
        if (hint) hint.textContent = done >= need ? `Ready! ${done} of ${stbInputs.length} filled: stop the bus for +10` : `${done} of ${stbInputs.length} filled. Fill ${need - done} more to stop the bus (+10 bonus)`;
        stbInputs.forEach((x) => x.classList.toggle('bad', !!x.value.trim() && !letterOk(x.value)));
      };
      const sendFill = (el) => { clearTimeout(timers[el.dataset.ci]); send('fill', { ci: Number(el.dataset.ci), value: el.value }); };
      stbInputs.forEach((el) => {
        el.addEventListener('input', () => { clearTimeout(timers[el.dataset.ci]); timers[el.dataset.ci] = setTimeout(() => sendFill(el), 350); refreshStop(); });
        el.addEventListener('change', () => sendFill(el));
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const n = stbInputs[Number(el.dataset.ci) + 1]; if (n) n.focus(); else el.blur(); } });
      });
      refreshStop();
      const stopBtn = $('#stopBus');
      if (stopBtn) stopBtn.onclick = () => { stbInputs.forEach(sendFill); send('stop'); };
    }
    // Say What You See
    bindLive();
    const swIn = $('#swGuess');
    if (swIn) {
      const go = async () => {
        const v = swIn.value.trim();
        if (!v) return swIn.focus();
        const r = await send('guess', { text: v });
        if (r && r.right) { swMsg = ''; window.CW.feedback('good', main); lastFormKey = ''; return undefined; }
        swMsg = r && r.error ? r.error : `Nope, not “${v}”. Try again!`;
        swIn.value = '';
        const m = $('#swMsg'); if (m) { m.textContent = swMsg; m.classList.remove('hidden'); }
        window.CW.buzz(120); window.CW.shake(swIn);
        swIn.focus();
        return undefined;
      };
      $('#swBtn').onclick = go;
      swIn.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    }
    // Longshots
    const lsIn = $('#lsShot');
    if (lsIn) {
      const go = () => { const v = lsIn.value.trim(); if (!v) return lsIn.focus(); send('shoot', { text: v }); return undefined; };
      $('#lsShoot').onclick = go;
      lsIn.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    }
    // Doodle Bluff
    if (g.id === 'doodle') {
      bindCanvas(g);
      const lie = $('#ddLie');
      if (lie) {
        const go = async () => {
          const v = lie.value.trim();
          if (!v) return lie.focus();
          const r = await send('lie', { text: v });
          if (r && r.error) { ddErr = r.error; const er = $('#ddErr'); er.textContent = r.error; er.classList.remove('hidden'); } else { ddErr = ''; }
          return undefined;
        };
        $('#ddLieBtn').onclick = go;
        lie.onkeydown = (e) => { if (e.key === 'Enter') go(); };
      }
      main.querySelectorAll('[data-ddpick]').forEach((b) => b.addEventListener('click', () => send('pick', { id: b.dataset.ddpick })));
    }
    // Imposter controls
    const peek = $('#peek');
    if (peek) peek.onclick = () => { peekRound = peekRound === `${g.round}` ? null : `${g.round}`; lastFormKey = ''; draw(); };
    const ready = $('#impReady');
    if (ready) ready.onclick = () => { peekRound = null; send('ready'); };
    const clueIn = $('#impClue');
    if (clueIn) {
      const go = () => {
        const v = clueIn.value.trim();
        if (!v) return clueIn.focus();
        const nrm = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!g.isImposter && g.word && nrm(v).includes(nrm(g.word))) { $('#impErr').classList.remove('hidden'); return undefined; }
        send('clue', { text: v });
        clueIn.value = '';
        return undefined;
      };
      $('#impSend').onclick = go;
      clueIn.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    }
    const guessIn = $('#impGuess');
    if (guessIn) {
      const go = () => { const v = guessIn.value.trim(); if (v) send('guess', { text: v }); };
      $('#impGuessBtn').onclick = go;
      guessIn.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    }
    main.querySelectorAll('[data-veto]').forEach((b) => b.addEventListener('click', () => { window.CW.buzz(12); send('veto', { pid: b.dataset.veto, ci: Number(b.dataset.vci) }); }));
    const safety = $('#safety');
    if (safety) safety.onclick = () => { if (input) input.value = ''; send('safety', { mi: Number(safety.dataset.mi) }); };
    main.querySelectorAll('[data-vote]').forEach((b) => b.addEventListener('click', () => send('vote', { i: Number(b.dataset.vote) })));
    main.querySelectorAll('[data-pid]').forEach((b) => b.addEventListener('click', () => send('vote', { pid: b.dataset.pid })));
    main.querySelectorAll('[data-choice]').forEach((b) => b.addEventListener('click', () => send('answer', { choice: Number(b.dataset.choice) })));
    main.querySelectorAll('[data-ctl]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.ctl === 'lobby' && !confirm('End the game for everyone?')) return;
      send(`ctl:${b.dataset.ctl}`);
    }));
  }
}());
