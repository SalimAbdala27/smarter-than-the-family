/* Game picker shared by the host screen and the VIP's phone. */
(function () {
  const { esc } = window.CW;
  const pick = { gameId: null, options: { categories: [], count: 15, custom: '', fresh: false, chase: true, rounds: 3, mode: 'classic', passes: 1, drawRounds: 1 } };

  function html(state) {
    const games = state.games;
    if (!pick.gameId) pick.gameId = state.lastGameId || games[0].id;
    const chosen = games.find((x) => x.id === pick.gameId);
    if (!chosen || chosen.locked) pick.gameId = games.find((x) => !x.locked).id;
    const n = state.players.filter((p) => p.connected).length;
    const g = games.find((x) => x.id === pick.gameId);
    const o = pick.options;
    let opts = '';
    if (g.id === 'pubquiz') {
      const photoBtn = state.photoCount ? `<button class="toggle ${o.categories.includes('ourphotos') ? 'on' : ''}" data-cat="ourphotos">📸 Our photos (${state.photoCount})</button>` : '';
      opts += `<div class="opts"><button class="toggle ${o.categories.length ? '' : 'on'}" data-mix="1">🎲 Mix of everything</button>${photoBtn}${g.categories.map((c) => `<button class="toggle ${o.categories.includes(c.id) ? 'on' : ''}" data-cat="${c.id}">${c.emoji} ${esc(c.name)}</button>`).join('')}</div>
        <div class="opts dim" style="font-size:.85em">${o.categories.length ? `Just ${o.categories.length} genre${o.categories.length > 1 ? 's' : ''}. Tap 🎲 to go back to a mix of everything.` : `A question from every genre${state.photoCount ? ', plus a few of your photos' : ''}, or tap genres to choose your own`}</div>
        ${state.photoCount ? '' : '<div class="opts dim" style="font-size:.85em">📸 Tip: everyone can add photos from their phone (baby photos work brilliantly)</div>'}
        <div class="opts"><button class="toggle ${o.chase ? 'on' : ''}" data-chase="1">🏃 Final Chase at the end</button></div>
        <div class="opts">${[10, 15, 20, 30].map((c) => `<button class="toggle ${o.count === c ? 'on' : ''}" data-count="${c}">${c} questions</button>`).join('')}</div>
        <div class="opts">${[['family', '👨‍👩‍👧 Family'], ['mixed', '🍺 Mixed'], ['hard', '🧠 Hard']].map(([d, l]) => `<button class="toggle ${(o.difficulty || 'mixed') === d ? 'on' : ''}" data-difficulty="${d}">${l}</button>`).join('')}</div>`;
      if (state.ai) {
        opts += `<div class="opts" style="width:100%"><input class="field" data-key="custom" id="customTopic" maxlength="60" placeholder="Or type any genre… e.g. 90s Premier League" value="${esc(o.custom)}"></div>`;
      }
    }
    if (g.id === 'stopthebus') {
      opts += `<div class="opts">
          <button class="toggle ${o.mode === 'classic' ? 'on' : ''}" data-mode="classic">📋 Classic categories</button>
          <button class="toggle ${o.mode === 'random' ? 'on' : ''}" data-mode="random">🎲 Random categories each round</button></div>
        <div class="opts">${[3, 5].map((r) => `<button class="toggle ${o.rounds === r ? 'on' : ''}" data-rounds="${r}">${r} rounds</button>`).join('')}</div>`;
    }
    if (g.id === 'longshots') {
      const packs = o.packs || ['football', 'culture'];
      opts += `<div class="opts">${[['football', '⚽ Football'], ['culture', '📱 Pop culture & more']].map(([id, label]) => `<button class="toggle ${packs.includes(id) ? 'on' : ''}" data-pack="${id}">${label}</button>`).join('')}</div>
        <div class="opts">${[7, 10].map((n) => `<button class="toggle ${(o.shots || 7) === n ? 'on' : ''}" data-shots="${n}">${n} shots</button>`).join('')}</div>`;
    }
    if (g.id === 'saywhat') {
      opts += `<div class="opts">${[8, 10, 12].map((n) => `<button class="toggle ${(o.pictures || 10) === n ? 'on' : ''}" data-pictures="${n}">${n} pictures</button>`).join('')}</div>
        <div class="opts"><button class="toggle ${!o.tiles ? 'on' : ''}" data-swtiles="0">🖼️ Whole picture</button><button class="toggle ${o.tiles ? 'on' : ''}" data-swtiles="1">🔲 Hidden under tiles</button></div>`;
    }
    if (g.id === 'doodle') {
      opts += `<div class="opts">${[1, 2].map((r) => `<button class="toggle ${o.drawRounds === r ? 'on' : ''}" data-drounds="${r}">${r === 1 ? 'One drawing each' : 'Two drawings each'}</button>`).join('')}</div>`;
    }
    if (g.id === 'imposter') {
      opts += `<div class="opts">${[3, 5].map((r) => `<button class="toggle ${o.rounds === r ? 'on' : ''}" data-rounds="${r}">${r} rounds</button>`).join('')}</div>
        <div class="opts">${[1, 2].map((n) => `<button class="toggle ${o.passes === n ? 'on' : ''}" data-passes="${n}">${n === 1 ? 'One clue each' : 'Two clues each'}</button>`).join('')}</div>`;
    }
    if (state.ai && !['stopthebus', 'imposter', 'doodle', 'longshots', 'saywhat'].includes(g.id)) {
      opts += `<div class="opts"><button class="toggle ${o.fresh ? 'on' : ''}" data-fresh="1">✨ Fresh content from Claude</button></div>`;
    }
    const need = g.minPlayers;
    const crewPick = `
      <div class="crew-pick">
        <div class="row" style="margin-bottom:8px"><b>Who's chasing tonight?</b><span class="dim" style="font-size:.8em">Also sets the title</span></div>
        <div class="crew-opts">${state.crews.map((c) => `
          <button class="crew-btn ${state.crew.id === c.id ? 'sel' : ''}" data-crew="${c.id}">
            <span class="art">${window.CW.crew(c.id, state.crew.id === c.id ? 'stomp' : 'sulk')}</span><span>${esc(c.name)}</span>
          </button>`).join('')}</div>
        <input class="field" data-key="crewname" id="crewName" maxlength="24" style="margin-top:8px;font-size:.95em;padding:10px 14px" placeholder="Or name them, e.g. The Johnsons" value="${esc(state.crew.name !== state.crew.defaultName ? state.crew.name : '')}">
      </div>`;
    return `${crewPick}
      <div class="games">
        ${games.map((x) => `
          <button class="game-card ${x.id === pick.gameId ? 'sel' : ''} ${x.locked ? 'locked' : ''}" ${x.locked ? 'disabled' : `data-game="${x.id}"`}>
            <h3>${x.locked ? '🔒 ' : ''}${esc(x.name)}</h3><p>${x.locked ? esc(x.locked) : `${esc(x.tagline)} · ${x.minPlayers}+ players`}</p>
          </button>`).join('')}
      </div>
      ${opts}
      ${state.gamesPlayed ? `<button class="btn block pink" data-awards style="margin-top:16px">🏆 End-of-night awards (${state.gamesPlayed} game${state.gamesPlayed === 1 ? '' : 's'} played)</button>` : ''}
      <div style="margin-top:16px">
        <button class="btn block" data-start ${n < need ? 'disabled' : ''}>
          ${n < need ? `Need ${need - n} more player${need - n > 1 ? 's' : ''}` : `Everybody's in — start ${esc(g.name)}`}
        </button>
      </div>`;
  }

  // Wire clicks inside root. `send(type, data)` performs the room action; `rerender()` redraws.
  function bind(root, send, rerender) {
    root.querySelectorAll('[data-game]').forEach((b) => b.addEventListener('click', () => { pick.gameId = b.dataset.game; rerender(); }));
    // Tilt each card towards the pointer (mouse on the TV/laptop; phones skip this).
    if (window.matchMedia && matchMedia('(hover: hover)').matches) root.querySelectorAll('.game-card').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty('--ry', `${x * 14}deg`);
        c.style.setProperty('--rx', `${-y * 12}deg`);
      });
      c.addEventListener('pointerleave', () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
    });
    root.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => {
      const c = b.dataset.cat; const cs = pick.options.categories;
      pick.options.categories = cs.includes(c) ? cs.filter((x) => x !== c) : cs.concat(c);
      rerender();
    }));
    root.querySelectorAll('[data-mix]').forEach((b) => b.addEventListener('click', () => { pick.options.categories = []; rerender(); }));
    root.querySelectorAll('[data-count]').forEach((b) => b.addEventListener('click', () => { pick.options.count = Number(b.dataset.count); rerender(); }));
    root.querySelectorAll('[data-difficulty]').forEach((b) => b.addEventListener('click', () => { pick.options.difficulty = b.dataset.difficulty; rerender(); }));
    root.querySelectorAll('[data-chase]').forEach((b) => b.addEventListener('click', () => { pick.options.chase = !pick.options.chase; rerender(); }));
    root.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { pick.options.mode = b.dataset.mode; rerender(); }));
    root.querySelectorAll('[data-passes]').forEach((b) => b.addEventListener('click', () => { pick.options.passes = Number(b.dataset.passes); rerender(); }));
    root.querySelectorAll('[data-rounds]').forEach((b) => b.addEventListener('click', () => { pick.options.rounds = Number(b.dataset.rounds); rerender(); }));
    root.querySelectorAll('[data-pack]').forEach((b) => b.addEventListener('click', () => {
      const cur = pick.options.packs || ['football', 'culture'];
      const id = b.dataset.pack;
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : cur.concat(id);
      pick.options.packs = next.length ? next : cur; // always keep at least one
      rerender();
    }));
    root.querySelectorAll('[data-swtiles]').forEach((b) => b.addEventListener('click', () => { pick.options.tiles = b.dataset.swtiles === '1'; rerender(); }));
    root.querySelectorAll('[data-pictures]').forEach((b) => b.addEventListener('click', () => { pick.options.pictures = Number(b.dataset.pictures); rerender(); }));
    root.querySelectorAll('[data-shots]').forEach((b) => b.addEventListener('click', () => { pick.options.shots = Number(b.dataset.shots); rerender(); }));
    root.querySelectorAll('[data-drounds]').forEach((b) => b.addEventListener('click', () => { pick.options.drawRounds = Number(b.dataset.drounds); rerender(); }));
    root.querySelectorAll('[data-fresh]').forEach((b) => b.addEventListener('click', () => { pick.options.fresh = !pick.options.fresh; rerender(); }));
    const ct = root.querySelector('#customTopic');
    if (ct) ct.addEventListener('input', () => { pick.options.custom = ct.value; });
    root.querySelectorAll('[data-crew]').forEach((b) => b.addEventListener('click', () => send('crew', { id: b.dataset.crew, name: '' })));
    const cn = root.querySelector('#crewName');
    if (cn) {
      cn.addEventListener('change', () => send('crew', { name: cn.value }));
      cn.addEventListener('keydown', (e) => { if (e.key === 'Enter') cn.blur(); });
    }
    const aw = root.querySelector('[data-awards]');
    if (aw) aw.addEventListener('click', () => send('start', { gameId: 'awards', options: {} }));
    const st = root.querySelector('[data-start]');
    if (st) st.addEventListener('click', () => send('start', { gameId: pick.gameId, options: { ...pick.options, custom: pick.options.custom.trim() } }));
  }

  window.CW.lobby = { html, bind, pick };
}());
