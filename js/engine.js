/* Midnight Call — adventure engine (dialogue, choices, investigation, deduction). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var app = $('app'), cv = $('screen'), cx = cv.getContext('2d'), img = cx.createImageData(160, 120);
  var faceCx = $('face').getContext('2d');
  var SAVE_KEY = 'midnightcall.ep1.v1';
  function saveKey(ep) { return 'midnightcall.' + ep + '.v1'; }

  var G = window.G = {
    st: null, scene: 'black', sceneState: {}, spots: [], seen: {}, fx: {},
    CHARS: {}, CLUES: {}, PEOPLE: {}, hintFn: null
  };

  // ---------------------------------------------------------------- language (ja / en)
  G.lang = (function () {
    try { var l = localStorage.getItem('midnightcall.lang'); if (l === 'ja' || l === 'en') return l; } catch (e) { }
    var nl = (navigator.language || navigator.userLanguage || 'ja').toLowerCase();
    return nl.indexOf('ja') === 0 ? 'ja' : 'en';
  })();
  G.setLang = function (l) { G.lang = l; try { localStorage.setItem('midnightcall.lang', l); } catch (e) { } document.documentElement.lang = l; };
  G.T = function (s) {
    if (G.lang !== 'en' || s === null || s === undefined) return s;
    s = String(s); var D = window.I18N_EN || {};
    if (Object.prototype.hasOwnProperty.call(D, s)) return D[s];
    for (var k = s.length - 1; k > 3; k--) { var p = s.slice(0, k); if (Object.prototype.hasOwnProperty.call(D, p)) return D[p] + G.T(s.slice(k)); }
    if (G._miss && /[\u3040-\u30ff\u4e00-\u9fff]/.test(s)) G._miss[s] = 1;
    return s;
  };
  G.tf = function (tpl) { var s = G.T(tpl), a = arguments; for (var i = 1; i < a.length; i++) s = s.split('{' + (i - 1) + '}').join(a[i]); return s; };
  var T = G.T, tf = G.tf;

  // ---------------------------------------------------------------- state
  G.fresh = function (rev) { var s = G.newState(rev); s.flags.w = HIST.ways(); return s; };   // a game from the beginning remembers which ways were taken before
  G.newState = function (rev) {
    return { rev: rev || 1, chapter: null, clues: [], newClues: {}, clueText: {}, people: {}, flags: {}, signal: 5, hints: 3, mistakes: 0, hintsUsed: 0, time: '23:58', onAir: false, seen: {} };
  };
  G.save = function () { G.st.hn = HIST.mark(); HIST.flush(); HIST.put(saveKey(G.ep), JSON.stringify(G.st)); };
  var CLEAR_KEY = 'midnightcall.cleared.v1';
  G.clearedList = function () { try { var a = JSON.parse(localStorage.getItem(CLEAR_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  G.isCleared = function (ep) { if (G.clearedList().indexOf(ep) >= 0) return true; var s = G.load(ep); return !!(s && s.chapter === 'end'); };
  G.markCleared = function (ep) { var a = G.clearedList(); if (a.indexOf(ep) < 0) { a.push(ep); HIST.put(CLEAR_KEY, JSON.stringify(a)); } };
  G.load = function (ep) { try { var s = localStorage.getItem(saveKey(ep)); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
  G.clearSave = function (ep) { try { localStorage.removeItem(saveKey(ep || G.ep)); } catch (e) { } };
  // progress inside an investigation is saved too, so closing the browser there loses nothing
  G.saveMid = function () { if (!G.st || !G.ep) return; G.st.seen = G.seen; G.st.mid = G.st.chapter; if (!rp) G.save(); };
  G.resumed = function () { return !!(G.st && G.st.mid && G.st.mid === G.st.chapter); };
  G.flag = function (k, v) { if (v === undefined) return !!G.st.flags[k]; G.st.flags[k] = v; };

  // ---------------------------------------------------------------- the player's own saves
  // The story runs as one long script, so a save holds the state at the start of the chapter and everything the
  // player has done since. Loading plays those steps again, silently and at once, up to the very same line.
  // If a later version of the game has changed the chapter, the replay stops at the first difference and play goes on from there.
  var rec = null, rp = null, SLOTS = 3;
  function slotKey(i) { return 'midnightcall.slot' + i + '.v1'; }
  function hash(s) { var x = 5381; s = String(s); for (var i = 0; i < s.length; i++) x = (x * 33 ^ s.charCodeAt(i)) >>> 0; return x.toString(36); }
  function note(kind, key, v) { if (rec) rec.log.push(v === undefined ? [kind, key] : [kind, key, v]); }
  var later = null;   // what the text box showed last during the replay; drawn once, when play goes on
  function endReplay() { rp = null; if (window.SND) SND.hush = false; app.classList.remove('loading'); var f = later; later = null; if (f) f(); }
  // the next recorded step, if it is the one the story is asking for now
  function replay(kind, key) {
    if (!rp) return null;
    var e = rp.log[rp.i];
    if (!e || e[0] !== kind || (e[1] !== key && !(kind === 's' && rp.otherLang))) { endReplay(); return null; }
    rp.i++; rec.log.push(e); if (rp.i >= rp.log.length) endReplay();
    return { v: e[2] };
  }
  G.replaying = function () { return !!rp; };
  // ask the player something once: from the recording, or live (and then recorded)
  function act(kind, key, live) {
    var r = replay(kind, key); if (r) return Promise.resolve(r.v === undefined ? null : r.v);
    return live().then(function (v) { note(kind, key, v); return v; });
  }
  G.slot = function (i) { try { var s = JSON.parse(localStorage.getItem(slotKey(i)) || 'null'); if (s) s.slot = i; return s && s.ep && s.base ? s : null; } catch (e) { return null; } };
  // the record at a fork: the player's own, else the one that comes with the game (for an episode finished before the forks were made)
  G.forkRec = function (id) { var s = null; try { s = JSON.parse(HIST.kept(id) || 'null'); } catch (e) { } if (s && s.base) return s;
    s = JSON.parse(JSON.stringify((window.FORKREC || {})[id] || null)); if (s) { var b = JSON.parse(s.base); b.flags.w = HIST.ways(); s.base = JSON.stringify(b); } return s;
  };
  G.slots = function () { var a = []; for (var i = 1; i <= SLOTS; i++) a.push(G.slot(i)); return a; };
  G.writeSlot = function (i) {
    if (!rec || !G.st || rp) return false;
    var C = G.chapters.filter(function (c) { return c.id === G.st.chapter; })[0] || {};
    try {
      if (!HIST.put(slotKey(i), JSON.stringify({ ep: G.ep, ch: G.st.chapter, title: C.title || '', time: G.st.time, clues: G.st.clues.length, at: Date.now(), lang: G.lang, scene: rec.scene, base: rec.base, log: rec.log }))) return false;
      HIST.toSlot(i, JSON.parse(rec.base).hn);
      return !!G.slot(i);
    } catch (e) { return false; }
  };

  // the kept text is Japanese. A heading is made of several parts, and a name can carry the line it came over
  function histT(s) {
    var E = window.I18N_EN || {}, m; if (G.lang !== 'en' || typeof s !== 'string' || E[s]) return G.T(s);
    if (s.indexOf('　') > 0 && s.length < 60 && !/[。！？]/.test(s)) { m = s.indexOf('　'); var h = s.slice(0, m); return (E[h] || h) + '  ' + histT(s.slice(m + 1)); }
    if ((m = /^(.+)（([^（）]+)）$/.exec(s)) && E[m[1]] && E[m[2]]) return E[m[1]] + ' (' + E[m[2]] + ')';
    return G.T(s);
  }
  HIST.setup({ key: 'midnightcall', ends: [{ id: 'good', name: 'グッドエンド', title: '「二分遅れの灯」' }, { id: 'bad1', name: 'バッドエンド1', title: '「二十二時四十分」' }, { id: 'bad2', name: 'バッドエンド2', title: '「つながらなかった電話」' }], done: function () { return G.isCleared('ep5'); }, T: histT, fmt: function (t) { var k = parse(t); return html(k, k.length); }, blocked: function () { return !!rp || !$('modal').classList.contains('hidden'); }, sound: function () { SND.init(); SND.play('page'); }, right: 108, top: 5, h: 30,
    name: function (n) { if (G.lang !== 'en') return n; var m = /^(.+)（(.*)）$/.exec(n); return m && !(window.I18N_EN || {})[n] ? T(m[1]) + ' (' + T(m[2]) + ')' : T(n); } });

  // ---------------------------------------------------------------- render loop
  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (now - last < 45) return;
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    var ws = G.walkState;
    if (ws && ws.hold && G.walkInputOn) { ws.target = Math.max(8, Math.min(ws.worldW - 8, ws.rx + ws.hold * 30)); ws.moving = true; }
    if (ws && ws.moving) {
      var d = ws.target - ws.rx, stepPx = 112 * dt;
      if (Math.abs(d) <= stepPx) { ws.rx = ws.target; ws.moving = false; }
      else { ws.rx += Math.sign(d) * stepPx; ws.dir = Math.sign(d); }
      ws.camX = Math.max(0, Math.min(ws.worldW - 160, ws.rx - 80));
      if (Math.floor(now / 140) !== ws._lastStep && Math.floor(now / 280) % 2 === 0) { ws._lastStep = Math.floor(now / 140); SND.play('foot'); }
    }
    if (ws && !ws.moving && !ws.hold && ws.queued && ws.onArrive) { var cb = ws.onArrive; ws.onArrive = null; cb(); }
    var st = Object.assign({}, G.sceneState, G.fx);
    ART.render(G.scene, now, st);
    // blinking markers on unexamined hotspots
    if (G.spots.length && Math.floor(now / 450) % 2 === 0) {
      for (var i = 0; i < G.spots.length; i++) {
        var s = G.spots[i]; if (!s.mark || G.seen[G.scene + ':' + s.id]) continue;
        var mx = s.mark[0] - (G.walkState ? Math.round(G.walkState.camX) : 0), my = s.mark[1];
        [[0, -2], [-1, -1], [1, -1], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, 2]].forEach(function (p) { var x = mx + p[0], y = my + p[1]; if (x >= 0 && y >= 0 && x < 160 && y < 120) ART.buf[y * 160 + x] = 10; });
      }
    }
    if (G.walkState) drawMinimap(G.walkState, now);
    if (G.walkState && G.walkInputOn) {
      var ns = G._nearestSpot && G._nearestSpot();
      if (ns && ns.mark) { var ax = ns.mark[0] - Math.round(G.walkState.camX), ay = ns.mark[1] - 7 + (Math.floor(now / 300) % 2);
        [[0, 0], [-1, -1], [0, -1], [1, -1], [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2]].forEach(function (p) { var x = ax + p[0], y = ay + p[1]; if (x >= 0 && y >= 0 && x < 160 && y < 120) ART.buf[y * 160 + x] = 10; }); }
    }
    ART.blit(cx, img);
  }
  requestAnimationFrame(frame);


  // ---- walking scene overlay: a strip that shows where Ruka is in the whole area, and edge arrows
  var MM_X0 = 10, MM_X1 = 126, MM_Y = 3;
  function bset(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < 160 && y < 120) ART.buf[y * 160 + x] = c; }
  function drawMinimap(ws, now) {
    var len = MM_X1 - MM_X0, W2 = ws.worldW, i;
    for (i = MM_X0 - 1; i <= MM_X1 + 1; i++) for (var y = MM_Y - 2; y <= MM_Y + 2; y++) bset(i, y, 0);
    for (i = MM_X0; i <= MM_X1; i++) bset(i, MM_Y, 3);
    // visible part of the area
    var v0 = MM_X0 + Math.round(ws.camX / W2 * len), v1 = MM_X0 + Math.round((ws.camX + 160) / W2 * len);
    for (i = v0; i <= v1; i++) bset(i, MM_Y, 5);
    bset(v0, MM_Y - 1, 6); bset(v0, MM_Y + 1, 6); bset(v1, MM_Y - 1, 6); bset(v1, MM_Y + 1, 6);
    // places to look at
    (ws.spots || []).forEach(function (s) { var sx = MM_X0 + Math.round((s.r[0] + s.r[2] / 2) / W2 * len); var seen = G.seen[G.scene + ':' + s.id]; bset(sx, MM_Y - 1, seen ? 4 : 8); bset(sx, MM_Y + 1, seen ? 4 : 8); });
    // Ruka
    var rx = MM_X0 + Math.round(ws.rx / W2 * len);
    for (var dy = -2; dy <= 2; dy++) { bset(rx, MM_Y + dy, 10); }
    bset(rx - 1, MM_Y, 10); bset(rx + 1, MM_Y, 10);
    if (!G.walkInputOn) return;
    var blink = Math.floor(now / 400) % 2 ? 7 : 9;
    if (ws.camX > 1) [[0, 0], [1, -1], [1, 0], [1, 1], [2, -2], [2, -1], [2, 0], [2, 1], [2, 2]].forEach(function (p) { bset(3 + p[0], 60 + p[1], blink); });
    if (ws.camX < W2 - 161) [[0, 0], [-1, -1], [-1, 0], [-1, 1], [-2, -2], [-2, -1], [-2, 0], [-2, 1], [-2, 2]].forEach(function (p) { bset(156 + p[0], 60 + p[1], blink); });
  }

  // screen position -> 160x120 picture position; the picture keeps 4:3 inside the canvas box (object-fit: contain)
  function toPixel(e) {
    var r = cv.getBoundingClientRect(), k = Math.min(r.width / 160, r.height / 120) || 1;
    return [(e.clientX - r.left - (r.width - 160 * k) / 2) / k, (e.clientY - r.top - (r.height - 120 * k) / 2) / k];
  }
  G._toPixel = toPixel;

  var OUTDOOR = { title: 1, walk: 1, fogscape: 1, pier: 1, boat: 1, cape: 1, sea1996: 1 };
  G.setScene = function (id, state) { G.scene = id; G.sceneState = state || {}; G.spots = []; if (window.SND && SND.waves) SND.waves(OUTDOOR[id] ? 'out' : 'in'); };
  G.patchScene = function (p) { Object.assign(G.sceneState, p); };

  // ---------------------------------------------------------------- HUD
  G.setTime = function (t) { G.st.time = t; $('clock-text').textContent = t; G.sceneState.time = t; drawDial(t); };
  // a tiny analog clock beside the digital one
  function drawDial(t) {
    var cv = $('hud-dial'); if (!cv) return; var c = cv.getContext('2d'), m = /^(\d+):(\d+)/.exec(t || '');
    c.clearRect(0, 0, 32, 32); if (!m) return;
    var h = (+m[1]) % 12, mi = +m[2];
    c.fillStyle = '#d8d8d0'; c.beginPath(); c.arc(16, 16, 15, 0, 6.2832); c.fill();
    c.fillStyle = '#16161a'; c.beginPath(); c.arc(16, 16, 13, 0, 6.2832); c.fill();
    c.fillStyle = '#9a9a94'; for (var k = 0; k < 12; k++) { var a = k / 12 * 6.2832; c.fillRect(Math.round(16 + Math.sin(a) * 11) - 1, Math.round(16 - Math.cos(a) * 11) - 1, 2, 2); }
    function hand(frac, len, w, col) { var a = frac * 6.2832; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'square'; c.beginPath(); c.moveTo(16, 16); c.lineTo(16 + Math.sin(a) * len, 16 - Math.cos(a) * len); c.stroke(); }
    hand((h + mi / 60) / 12, 7, 3, '#f0f0ea'); hand(mi / 60, 11, 2, '#c8c8c2');
  }
  // ---- timeline: every time of day written in the clues the player has found, in order
  function tlMinutes(h, m, ctx) {
    if (/(夜|毎晩|晩)$/.test(ctx) && h < 12) h += 12;
    else if (/(朝|午前)$/.test(ctx)) { /* keep */ }
    else if (h < 6) h += 24;
    return h * 60 + m;
  }
  function tlLabel(min) { var h = Math.floor(min / 60), m = min % 60; return h + ':' + (m < 10 ? '0' : '') + m; }
  G.timeline = function () {
    var out = [];
    G.st.clues.forEach(function (id) {
      var C = G.CLUES[id]; if (!C) return;
      if (C.tl === false) return;
      var tl = typeof C.tl === 'function' ? C.tl() : C.tl; if (tl) { tl.forEach(function (e) { var mm = /^(\d+):(\d+)/.exec(e[0]); out.push({ min: (+mm[1]) * 60 + (+mm[2]), text: e[1], src: C.name }); }); return; }
      var txt = C.desc.replace(/\n/g, '。');
      txt.split(/。/).forEach(function (sen) {
        var re = /(\d{1,2})(?::(\d{2})|時(?:(\d{1,2})分|半)?)/g, mt, seen = {};
        while ((mt = re.exec(sen))) {
          var h = +mt[1], m = mt[2] ? +mt[2] : (mt[3] ? +mt[3] : (/半$/.test(mt[0]) ? 30 : 0));
          if (h > 30) continue;
          var min = tlMinutes(h, m, sen.slice(Math.max(0, mt.index - 2), mt.index));
          if (seen[min]) continue; seen[min] = 1;
          out.push({ min: min, text: sen.trim().slice(0, 60), src: C.name });
        }
      });
    });
    out.sort(function (a, b) { return a.min - b.min; });
    return out;
  };
  function timelineTab(body) {
    var rows = G.timeline(), now = /^(\d+):(\d+)/.exec(G.st.time || ''), nowMin = now ? (+now[1]) * 60 + (+now[2]) : -1, placed = false;
    if (nowMin >= 0 && nowMin < 6 * 60) nowMin += 24 * 60;
    var wrap = document.createElement('div'); wrap.className = 'tl';
    if (!rows.length) { body.innerHTML = '<div class="empty-note">' + T('時刻の出てくる手がかりは、まだない') + '</div>'; return; }
    var head = document.createElement('div'); head.className = 'card'; head.innerHTML = '<p>' + T('手がかりに出てくる時刻を、早い順にならべたもの。') + '</p>'; body.appendChild(head);
    rows.forEach(function (r) {
      if (!placed && nowMin >= 0 && r.min > nowMin) { var nw = document.createElement('div'); nw.className = 'tl-row tl-now'; nw.innerHTML = '<b>' + tlLabel(nowMin) + '</b><p>' + T('いま') + '</p>'; wrap.appendChild(nw); placed = true; }
      var d = document.createElement('div'); d.className = 'tl-row';
      d.innerHTML = '<b>' + tlLabel(r.min) + '</b><p>' + esc(T(r.text)) + '<small>' + esc(T(r.src)) + '</small></p>';
      wrap.appendChild(d);
    });
    if (!placed && nowMin >= 0) { var nw2 = document.createElement('div'); nw2.className = 'tl-row tl-now'; nw2.innerHTML = '<b>' + tlLabel(nowMin) + '</b><p>' + T('いま') + '</p>'; wrap.appendChild(nw2); }
    body.appendChild(wrap);
  }
  G.setOnAir = function (v) { G.st.onAir = v; $('onair-dot').classList.toggle('on', !!v); G.sceneState.onAir = v; };
  G.setTitle = function (t) { $('hud-title').textContent = T(t); };
  G.drawSignal = function () {
    var bars = $('hud-signal').children;
    for (var i = 0; i < 5; i++) bars[i].classList.toggle('off', i >= G.st.signal);
    $('hint-count').textContent = G.st.hints;
  };
  var songTimer = null;
  G.song = function (name, sec) {
    var bar = $('songbar'); bar.classList.remove('hidden'); $('song-name').textContent = '♪ ' + T(name);
    $('song-left').textContent = sec ? tf('残り {0}', Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2)) : 'ON AIR';
    SND.song(true, /ワルツ/.test(name) ? 'waltz' : 'blues');
  };
  G.songLeft = function (txt) { $('song-left').textContent = T(txt); };
  G.songOff = function () { $('songbar').classList.add('hidden'); SND.song(false); };

  // ---------------------------------------------------------------- effects
  G.wait = function (ms) { return rp ? Promise.resolve() : new Promise(function (r) { setTimeout(r, ms); }); };
  G.flash = function (purple) { if (rp) return; var f = $('flash'); f.className = ''; void f.offsetWidth; f.className = 'go' + (purple ? ' purple' : ''); };
  G.shake = function () { if (rp) return; var s = $('stage'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); };
  G.staticFx = async function (ms, amt) { G.fx.static = amt || 1; SND.play('static'); await G.wait(ms || 400); G.fx.static = 0; };
  G.toast = function (msg) { if (rp) return; var t = $('toast'); t.textContent = T(msg); t.classList.remove('hidden'); t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; clearTimeout(G._tt); G._tt = setTimeout(function () { t.classList.add('hidden'); }, 2300); };
  G.caption = async function (main, sub, ms) {
    if (G.ep) HIST.head((sub ? sub + '　' : '') + main.replace(/\n/g, '　'));
    if (rp) return;
    var c = $('caption'); c.innerHTML = (sub ? '<small>' + sub + '</small>' : '') + T(main); c.classList.remove('hidden');
    await G.wait(ms || 2200); c.classList.add('hidden');
  };

  // ---------------------------------------------------------------- input
  var tapResolver = null;
  function onAdvance(e) { if (tapResolver) { var r = tapResolver; r(e); } else if (!$('choices').classList.contains('hidden')) revealChoices(); }
  $('dialog').addEventListener('click', onAdvance);
  // keyboard: in walking scenes ←/→ (or A/D) walk, Enter/Space/↑ examine what is nearby; elsewhere Enter/Space advance text
  function walkKeyDir(k) { return (k === 'ArrowLeft' || k === 'a' || k === 'A') ? -1 : (k === 'ArrowRight' || k === 'd' || k === 'D') ? 1 : 0; }
  function nearestSpot(ws) {
    var best = null, bd = 1e9;
    (ws.spots || []).forEach(function (s) { var cx = s.r[0] + s.r[2] / 2, d = Math.min(Math.abs(ws.rx - s.x), Math.abs(ws.rx - cx)); if (d < bd) { bd = d; best = s; } });
    return bd <= 18 ? best : null;
  }
  G._nearestSpot = function () { return G.walkState ? nearestSpot(G.walkState) : null; };
  document.addEventListener('keydown', function (e) {
    if (!$('modal').classList.contains('hidden')) return;
    var ws = G.walkState;
    if (ws && G.walkInputOn) {
      var dir = walkKeyDir(e.key);
      if (dir) { e.preventDefault(); SND.init(); ws.hold = dir; ws.queued = { type: 'go' }; return; }
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault(); var sp = nearestSpot(ws);
        if (sp) { ws.hold = 0; ws.queued = { type: 'spot', spot: sp }; ws.target = sp.x; ws.moving = Math.abs(sp.x - ws.rx) > 0.5; }
        else G.toast('近くに調べられるものはない');
        return;
      }
      return;
    }
    var ch = $('choices');
    if (!ch.classList.contains('hidden')) {   // a menu is open: up/down (or a number) picks, Enter decides
      var bs = Array.prototype.slice.call(ch.querySelectorAll('button')), at = bs.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var to = at < 0 ? (e.key === 'ArrowDown' ? 0 : bs.length - 1) : (at + (e.key === 'ArrowDown' ? 1 : bs.length - 1)) % bs.length; if (bs[to]) bs[to].focus(); return; }
      if (/^[1-9]$/.test(e.key) && bs[+e.key - 1]) { e.preventDefault(); bs[+e.key - 1].click(); return; }
      if ((e.key === ' ' || e.key === 'Enter') && at >= 0) return;   // the browser presses the focused button
    }
    if (document.activeElement && document.activeElement.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter') && !tapResolver) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onAdvance(e); }
  });
  document.addEventListener('keyup', function (e) {
    var ws = G.walkState; if (!ws) return;
    if (walkKeyDir(e.key) && ws.hold === walkKeyDir(e.key)) { ws.hold = 0; ws.target = ws.rx; ws.moving = false; }
  });
  var holdTimer = null, holdActive = false;
  cv.addEventListener('pointerdown', function (e) {
    if (!(G.walkState && G.walkInputOn)) return;
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 160, y = (e.clientY - r.top) / r.height * 120;
    if (y <= MM_Y + 6) return;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(function () {
      var ws = G.walkState; if (!ws || !G.walkInputOn) return;
      holdActive = true; ws.hold = (x + ws.camX) < ws.rx ? -1 : 1; ws.queued = { type: 'go' }; SND.init();
    }, 260);
  });
  function endHold() { clearTimeout(holdTimer); var ws = G.walkState; if (holdActive && ws) { ws.hold = 0; ws.target = ws.rx; ws.moving = false; } }
  cv.addEventListener('pointerup', endHold); cv.addEventListener('pointercancel', endHold); cv.addEventListener('pointerleave', endHold);
  cv.addEventListener('click', function (e) {
    if (holdActive) { holdActive = false; return; }   // the long press already moved Ruka

    var pt = toPixel(e), x = pt[0], y = pt[1];
    if (G.walkState && G.walkInputOn) { G._walkTap(x, y); return; }
    if (mapTap && !$('choices').classList.contains('hidden')) { mapTap(x, y); return; }
    if (actionResolver && G.spots.length) {
      for (var i = G.spots.length - 1; i >= 0; i--) {
        var s = G.spots[i], q = s.r;
        if (x >= q[0] - 3 && x <= q[0] + q[2] + 3 && y >= q[1] - 3 && y <= q[1] + q[3] + 3) { emit({ type: 'spot', spot: s }); return; }
      }
      G.toast('ほかの場所を調べよう');
      return;
    }
    onAdvance(e);
  });
  var actionResolver = null, mapTap = null;
  function emit(a) { if (actionResolver) { var r = actionResolver; actionResolver = null; r(a); } }
  G._emit = emit; G._waiting = function () { return !!actionResolver; };
  Array.prototype.forEach.call(document.querySelectorAll('#nav button'), function (b) {
    b.addEventListener('click', function () {
      SND.init(); var t = b.getAttribute('data-nav');
      if (G.walkState && G.walkInputOn) { var ws = G.walkState; ws.target = ws.rx; ws.moving = false; ws.queued = { type: 'nav', nav: t }; return; }
      emit({ type: t });
    });
  });

  // ---------------------------------------------------------------- dialogue
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  // markup: 【強調】 → em, {p|text} purple, {g|text} glitch
  function parse(text) {
    var out = [], cls = '', i = 0;
    while (i < text.length) {
      var ch = text.charAt(i);
      if (ch === '{' && text.charAt(i + 2) === '|') { cls = text.charAt(i + 1) === 'p' ? 'p' : 'glitch'; i += 3; continue; }
      if (ch === '}' && cls && cls !== 'em') { cls = ''; i++; continue; }
      if (ch === '【') { out.push({ c: ch, k: 'em-open' }); cls = 'em'; i++; continue; }
      if (ch === '】') { out.push({ c: ch, k: 'em-close' }); cls = ''; i++; continue; }
      out.push({ c: ch, k: cls }); i++;
    }
    return out;
  }
  // the part not typed yet is laid out too, but invisible, so lines never jump while the text is typed
  function html(tokens, n) {
    var s = '', open = null, cut = Math.min(n, tokens.length);
    for (var i = 0; i <= tokens.length; i++) {
      if (i === cut && cut < tokens.length) {
        if (open === 'em') s += '</em>'; else if (open) s += '</span>';
        return s + '<span class="untyped" aria-hidden="true">' + esc(tokens.slice(cut).filter(function (x) { return x.k !== 'em-open' && x.k !== 'em-close'; }).map(function (x) { return x.c; }).join('')) + '</span>';
      }
      if (i >= tokens.length) break;
      var t = tokens[i];
      if (t.k === 'em-open') { if (open) s += '</span>'; s += '<em>'; open = 'em'; continue; }
      if (t.k === 'em-close') { if (open === 'em') s += '</em>'; open = null; continue; }
      var want = t.k || null;
      if (want !== open) { if (open === 'em') s += '</em>'; else if (open) s += '</span>'; if (want) s += '<span class="' + want + '">'; open = want; }
      s += esc(t.c);
    }
    if (open === 'em') s += '</em>'; else if (open) s += '</span>';
    return s;
  }
  // sound on/off and text speed are remembered between visits
  var OPT_KEY = 'midnightcall.opts.v1';
  G.speed = 28;
  (function () { try { var o = JSON.parse(localStorage.getItem(OPT_KEY) || '{}'); if (o.speed === 12 || o.speed === 28 || o.speed === 42) G.speed = o.speed; if (o.sound === false) SND.setOn(false); } catch (e) { } })();
  function saveOpts() { try { localStorage.setItem(OPT_KEY, JSON.stringify({ speed: G.speed, sound: SND.isOn() })); } catch (e) { } }
  function setFace(who, opt) {
    var d = $('dialog'), f = $('face'), ch = G.CHARS[who];
    if (!who || !ch) { d.classList.add('narr'); $('speaker').textContent = T(opt && opt.label || ''); return; }
    d.classList.remove('narr');
    $('speaker').textContent = (opt && opt.label) ? T(opt.label) : T(ch.name) + (opt && opt.via ? (G.lang === 'en' ? ' (' + T(opt.via) + ')' : '（' + opt.via + '）') : '');
    f.classList.toggle('phone', false);
    if (ch.face) ART.portraitTo(faceCx, ch.face, {}); else { faceCx.fillStyle = '#16161a'; faceCx.fillRect(0, 0, 32, 32); faceCx.fillStyle = '#4d4d56'; faceCx.font = '20px sans-serif'; faceCx.fillText('?', 10, 24); }
  }
  // ---- lines read before. A line met for the first time stays for about half the time it takes to read it (so nobody who
  // is reading ever waits, but tapping fast can't throw it away). A line read before, in any earlier play, can be skipped at once.
  var readEp = null, readIds = {}, readAll = false, early = 0;
  function readKey(ep) { return 'midnightcall.read.' + ep + '.v1'; }
  function openRead(ep) {
    readEp = ep; readIds = {}; readAll = false; var t = null;
    try { t = localStorage.getItem(readKey(ep)); if (t === null && G.isCleared(ep)) localStorage.setItem(readKey(ep), t = '*'); } catch (e) { }   // finished in an older version, which kept no record
    if (t === '*') readAll = true; else (t || '').split(' ').forEach(function (k) { if (k) readIds[k] = 1; });
  }
  G.isRead = function (id) { return readAll || !!readIds[id]; };
  function markRead(id) { if (readAll || readIds[id] || !readEp) return; readIds[id] = 1; try { localStorage.setItem(readKey(readEp), Object.keys(readIds).join(' ')); } catch (e) { } }
  function holdMs(tokens) {
    var c = 0; tokens.forEach(function (t) { if (t.k !== 'em-open' && t.k !== 'em-close' && !/[\s。、…・─―「」『』（）【】〔〕！？.,!?()"'“”‘’:;\u2014-]/.test(t.c)) c++; });
    return Math.round(Math.max(400, Math.min(3600, c * (G.lang === 'en' ? 26 : 62))));
  }
  G.say = function (who, text, opt) {
    opt = opt || {};
    if (opt.ref && !rp && G._unseen) opt.ref.forEach(function (c) { if (!(c.charAt(0) === '!' ? G.flag(c.slice(1)) : G.hasClue(c))) G._unseen(c, text); });   // for the tests: a line that leans on something the player never saw
    var id = hash((who || '') + '|' + text);
    if (who && G.PEOPLE[who] && G.st && !(who in G.st.people)) G.st.people[who] = '';
    if (G.ep && !opt.nolog) { if (!who && !opt.label) HIST.narr(text); else if (/心の声/.test(opt.label || '')) HIST.inner(text); else HIST.line(opt.label || (G.CHARS[who] ? G.CHARS[who].name : who) + (opt.via ? '（' + opt.via + '）' : ''), text); }
    if (rp) later = function () { $('dialog').classList.remove('compact'); app.classList.add('talking'); setFace(who, opt); $('line').innerHTML = html(parse(T(text)), 9999); };
    if (replay('s', id)) return Promise.resolve();
    hideChoices(); $('dialog').classList.remove('compact'); app.classList.add('talking');
    setFace(who, opt);
    if (opt.sfx) SND.play(opt.sfx);
    if (opt.shake) G.shake();
    if (opt.flash) G.flash(opt.flash === 'purple');
    var tokens = parse(T(text)), n = 0, line = $('line'), next = $('next'), step = G.lang === 'en' ? 2 : 1;
    next.className = ''; next.textContent = '▼'; line.innerHTML = '';
    return new Promise(function (resolve) {
      var typed = false, timer = null, t0 = Date.now(), hold = G.isRead(id) ? 0 : holdMs(tokens), queued = false;
      function left() { return hold - (Date.now() - t0); }
      function ready() { return typed && left() <= 0; }
      function arrow() { if (tapResolver !== tap || !ready()) return; next.textContent = '▼'; next.className = 'show'; if (queued) go(); }
      function finish() { if (typed) return; typed = true; clearInterval(timer); line.innerHTML = html(tokens, tokens.length); if (ready()) arrow(); else setTimeout(arrow, Math.max(0, left()) + 5); }
      function go() { tapResolver = null; next.className = ''; next.textContent = '▼'; SND.play('advance'); markRead(id); note('s', id); resolve(); }
      function tap() {
        SND.init();
        if (ready()) { go(); return; }
        if (!typed) { finish(); SND.play('skip'); if (ready()) return; }
        else if (left() < 260) { queued = true; return; }   // a hair too early: go on by itself at the right moment
        // first reading: a thin line fills up until the text can go on
        if (next.className !== 'wait') { next.textContent = ''; next.className = 'wait'; next.style.setProperty('--hold', left() + 'ms'); }
        if (++early === 6) G.toast('はじめてのせりふは、▼が出ると進みます');
      }
      tapResolver = tap;
      if (opt.instant) finish(); else {
        timer = setInterval(function () {
          n += step; line.innerHTML = html(tokens, n);
          if (who && n % 2 === 0 && !opt.silent) SND.play('blip');
          if (n >= tokens.length) finish();
        }, G.speed);
      }
    });
  };
  G.n = function (text, opt) { return G.say(null, text, opt); };
  G.prompt = function (text) { if (rp) { later = function () { G.prompt(text); }; return; } app.classList.remove('talking'); $('dialog').classList.add('compact'); setFace(null); $('line').innerHTML = html(parse(T(text)), 9999); $('next').className = ''; };

  // ---------------------------------------------------------------- choices
  function hideChoices() { $('choices').classList.add('hidden'); $('choices').innerHTML = ''; app.classList.remove('choosing'); $('stage').style.height = ''; $('stage').classList.remove('fit'); }
  G.hideChoices = hideChoices;
  // buttons that have just appeared ignore taps for a moment: a finger still tapping through the text must not press one by accident
  var GUARD = 380;
  function openBox(row) { var box = $('choices'); box.innerHTML = ''; box.classList.remove('hidden'); app.classList.add('choosing'); var t0 = Date.now(); return { box: box, calm: function () { return Date.now() - t0 >= GUARD; } }; }
  // half: two or more such options in a row stand side by side
  var PLAIN = /^(手がかりを見せる|もどる|答えを選ぶ|手帳を見る|ハガキ.*|タイトルへ戻る|.*\{0\}.*)$/;   // buttons that are not part of the story
  G.choose = async function (opts, q, ask) {
    var i = await choose0(opts, q), o = opts[i], t = o && (o.text || o);
    if (t && G.ep && !PLAIN.test(t) && !/\bback\b/.test(o.cls || '') && !(o.half && o.cls === 'done')) { if (ask || q) HIST.narr(ask || q); HIST.chose(t); }
    return i;
  };
  // a fork of the story: the ways part here, and the one not taken is remembered as not seen
  // the way taken at a fork, in this episode or an earlier one: 1, 2, or 0 when it is not known
  G.way = function (id) { return (G.st.flags.w || {})[id] || 0; };
  G.fork = async function (id, q, opts) {
    var s = HIST.seen(id); G.prompt(q); function tag() { $('speaker').innerHTML = '<span class="forktag">' + esc(T('分かれ道')) + '</span>'; }
    if (!rp) { tag(); SND.play('page'); }
    var i = await choose0(opts.map(function (w, k) { return { text: w, cls: 'fork', tag: !s.length ? '' : s.indexOf(k) >= 0 ? '見た道' : 'まだ見ていない道' }; }));
    $('speaker').textContent = ''; HIST.fork(id, q, i, opts); G.st.flags.w = Object.assign({}, G.st.flags.w); G.st.flags.w[id] = i + 1; return i;
  };
  function choose0(opts, q) {
    return act('c', opts.length, function () {
      var P = openBox(), box = P.box, row = null;
      if (q) { var d = document.createElement('div'); d.className = 'q'; d.textContent = T(q); box.appendChild(d); }
      return new Promise(function (resolve) {
        opts.forEach(function (o, i) {
          if (typeof o === 'string') o = { text: o };
          if (o.hidden) return;
          var b = document.createElement('button'); b.innerHTML = esc(T(o.text)) + (o.tag ? '<span class="tag">' + esc(T(o.tag)) + '</span>' : '');
          if (o.cls) b.className = o.cls;
          if (o.off) b.disabled = true;
          b.addEventListener('click', function () { if (!P.calm()) return; SND.init(); SND.play('page'); hideChoices(); resolve(i); });
          if (o.half) { if (!row) { row = document.createElement('div'); row.className = 'row'; box.appendChild(row); } row.appendChild(b); } else { row = null; box.appendChild(b); }
        });
        revealChoices();
      });
    });
  }
  // the two helpers under every deduction: the notebook and a listener's postcard
  function helpers() { return [{ text: '手帳を見る', cls: 'done', half: true }, { text: tf('ハガキ（残り{0}枚）', G.st.hints), cls: 'done', half: true }]; }
  function helperRow(box, done) {
    var row = document.createElement('div'); row.className = 'row';
    helpers().forEach(function (h, i) { var b = document.createElement('button'); b.className = h.cls; b.textContent = T(h.text); b.onclick = function () { done(i ? { hint: true } : { note: true }); }; row.appendChild(b); });
    box.appendChild(row);
  }
  async function helped(a) { if (a.note) { await G.notebook(); return true; } if (a.hint) { await G.useHint(); return true; } return false; }
  // keep every choice on screen: if the list runs past the bottom, first make the picture smaller
  // (never below 45% of its height), then scroll so that the last button is visible
  function fitStage() {
    var stg = $('stage'), box = $('choices'); stg.style.height = ''; stg.classList.remove('fit');
    if (!box || box.classList.contains('hidden') || !box.lastElementChild) return;
    var vh = window.innerHeight || document.documentElement.clientHeight, h = stg.getBoundingClientRect().height;
    var bottom = box.getBoundingClientRect().bottom + (window.pageYOffset || 0), over = bottom - vh;
    if (over > 0 && h > 0) { stg.classList.add('fit'); stg.style.height = Math.round(Math.max(h * 0.45, h - over)) + 'px'; }
  }
  function revealChoices() {
    fitStage();
    var go = function () {
      var box = $('choices'); if (!box || box.classList.contains('hidden')) return;
      var last = box.lastElementChild; if (!last) return;
      var r = last.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
      if (r.bottom > vh - 4 || r.top < 0) last.scrollIntoView({ block: 'end', behavior: 'smooth' });
    };
    setTimeout(go, 30); setTimeout(go, 350);
  }
  window.addEventListener('resize', function () { if (!$('choices').classList.contains('hidden')) fitStage(); });
  G.revealChoices = revealChoices;

  // ---------------------------------------------------------------- clues / people
  G.hasClue = function (id) { return G.st.clues.indexOf(id) >= 0; };
  G.clue = function (id, updateText) {
    var had = G.hasClue(id);
    // already in the notebook and nothing new: stay quiet (no sound, no toast, no NEW mark)
    if (had && (!updateText || G.st.clueText[id] === updateText)) return;
    if (updateText) G.st.clueText[id] = updateText;
    if (!had) G.st.clues.push(id);
    G.st.newClues[id] = true;
    SND.play('clue');
    G.toast((had ? '手帳を更新：' : '手帳に記録：') + G.CLUES[id].name);
  };
  G.clueDesc = function (id) { return G.st.clueText[id] || G.CLUES[id].desc; };
  G.person = function (id, note) { G.st.people[id] = note || G.st.people[id] || ''; };

  // ---------------------------------------------------------------- modal
  var modalResolve = null;
  function openModal(title, tabs, build, foot) {
    $('modal-title').textContent = T(title); $('modal').classList.remove('hidden');
    var tb = $('modal-tabs'); tb.innerHTML = '';
    var cur = 0;
    function draw() {
      tb.innerHTML = '';
      (tabs || []).forEach(function (t, i) { var b = document.createElement('button'); b.textContent = T(t); if (i === cur) b.className = 'on'; b.onclick = function () { cur = i; draw(); }; tb.appendChild(b); });
      $('modal-body').innerHTML = ''; build($('modal-body'), cur); $('modal-body').scrollTop = 0;
    }
    draw();
    $('modal-foot').innerHTML = '';
    if (foot) foot($('modal-foot'));
  }
  function closeModal(v) { $('modal').classList.add('hidden'); var r = modalResolve; modalResolve = null; if (r) r(v === undefined ? null : v); }
  $('modal-close').addEventListener('click', function () { closeModal(null); });
  $('modal').addEventListener('click', function (e) { if (e.target === $('modal')) closeModal(null); });

  function clueCard(id, pick, tried) {
    var c = document.createElement('div'); c.className = 'card' + (pick ? ' pick' : '') + (tried ? ' tried' : '');
    var cl = G.CLUES[id];
    c.innerHTML = '<h4><span>' + esc(T(cl.name)) + (G.st.newClues[id] ? '<span class="new">NEW</span>' : '') + '</span><small>' + esc(T(tried ? 'ちがった' : (cl.cat || ''))) + '</small></h4><p>' + esc(T(G.clueDesc(id))) + '</p>';
    return c;
  }
  // mode: view | pick. Returns clue id (pick) or null.
  // multi: how many cards to choose together (returns a list)
  G.notebook = function (opts) {
    opts = opts || {};
    return opts.free ? openNotebook(opts) : act('n', opts.mode || 'view', function () { return openNotebook(opts); });
  };
  function openNotebook(opts) {
    return new Promise(function (resolve) {
      modalResolve = resolve;
      var pick = opts.mode === 'pick', t0 = Date.now(), chosen = [], join = null;
      function calm() { return Date.now() - t0 >= GUARD; }
      openModal(pick ? (opts.title || 'つきつける手がかりを選ぶ') : '手帳', pick ? ['手がかり'] : ['手がかり', '時刻表', '人物'], function (body, tab) {
        if (!pick && tab === 1) { timelineTab(body); return; }
        if (tab === 0) {
          if (opts.prompt) { var p = document.createElement('div'); p.className = 'card'; p.innerHTML = '<p>' + esc(T(opts.prompt)) + '</p>'; body.appendChild(p); }
          var list = (opts.only || G.st.clues).slice().reverse();
          if (opts.only) { var sn = document.createElement('div'); sn.className = 'empty-note'; sn.textContent = tf('手帳から、候補を{0}つにしぼった', opts.only.length); body.appendChild(sn); }
          if (!list.length) { body.innerHTML += '<div class="empty-note">' + T('まだ何も記録していない') + '</div>'; }
          list.forEach(function (id) {
            var no = pick && opts.tried && opts.tried.indexOf(id) >= 0, c = clueCard(id, pick, no);
            if (pick && opts.multi) c.addEventListener('click', function () {
              if (!calm()) return; SND.play('page'); var at = chosen.indexOf(id);
              if (at >= 0) chosen.splice(at, 1); else { if (chosen.length >= opts.multi) { var old = chosen.shift(); body.querySelector('[data-id="' + old + '"]').classList.remove('sel'); } chosen.push(id); }
              c.classList.toggle('sel', chosen.indexOf(id) >= 0); join.disabled = chosen.length < opts.multi;
            });
            else if (pick && !no) c.addEventListener('click', function () { if (!calm()) return; SND.play('page'); closeModal(id); });
            c.setAttribute('data-id', id);
            body.appendChild(c);
          });
          if (!pick) setTimeout(function () { G.st.newClues = {}; }, 50);
        } else {
          Object.keys(G.PEOPLE).forEach(function (k) {
            if (!(k in G.st.people)) return;
            var P = G.PEOPLE[k], c = document.createElement('div'); c.className = 'card person';
            var fc = document.createElement('canvas'); fc.width = 32; fc.height = 32; ART.portraitTo(fc.getContext('2d'), P.face);
            var d = document.createElement('div');
            d.innerHTML = '<h4><span>' + esc(T(P.name)) + '</span><small>' + esc(T(P.role)) + '</small></h4><p>' + esc(T(P.desc) + (G.st.people[k] ? '\n' + T(G.st.people[k]) : '')) + '</p>';
            c.appendChild(fc); c.appendChild(d); body.appendChild(c);
          });
        }
      }, pick && opts.cancel !== false ? function (f) {
        var b = document.createElement('button'); b.className = 'btn'; b.textContent = T('やめる'); b.onclick = function () { closeModal(null); }; f.appendChild(b);
        if (opts.multi) { join = document.createElement('button'); join.className = 'btn main'; join.textContent = T('この二つを合わせる'); join.disabled = true; join.onclick = function () { closeModal(chosen.slice()); }; f.appendChild(join); }
      } : null);
    });
  }
  G.homeHint = function () {
    return new Promise(function (resolve) {
      modalResolve = resolve;
      openModal('はじめに', null, function (body) {
        var c = document.createElement('div'); c.className = 'card';
        c.innerHTML = '<h4><span>' + T('ホーム画面に追加すると、遊びやすくなります') + '</span></h4><p>' + T('画面いっぱいで遊べて、セーブも消えにくくなります。') + '</p>';
        body.appendChild(c);
        [['iPhone', 'Safariの共有ボタン（□に↑）→「ホーム画面に追加」'], ['Android', 'Chromeのメニュー（︙）→「ホーム画面に追加」']].forEach(function (r) {
          var d = document.createElement('div'); d.className = 'card'; d.innerHTML = '<h4><span>' + r[0] + '</span></h4><p>' + esc(T(r[1])) + '</p>'; body.appendChild(d);
        });
        var n = document.createElement('div'); n.className = 'empty-note'; n.textContent = T('このままでも遊べます。この案内は最初の一回だけ出ます。'); body.appendChild(n);
      }, function (f) { var b = document.createElement('button'); b.className = 'btn'; b.textContent = T('はじめる'); b.onclick = function () { SND.play('page'); closeModal(null); }; f.appendChild(b); });
    });
  };
  G.listModal = function (title, items, last) { return act('l', items.length, function () { return openList(title, items, last); }); };
  function openList(title, items, last) {
    return new Promise(function (resolve) {
      modalResolve = resolve; var t0 = Date.now();
      openModal(title, null, function (body) {
        items.forEach(function (it, i) {
          var c = document.createElement('div'); c.className = 'card pick';
          c.innerHTML = '<h4><span>' + esc(T(it.text)) + '</span><small>' + esc(T(it.tag || '')) + '</small></h4>' + (it.desc ? '<p>' + esc(T(it.desc)) + '</p>' : '');
          c.addEventListener('click', function () { if (Date.now() - t0 < GUARD) return; if (it.off) return; SND.play('page'); closeModal(i); });
          if (it.off) c.classList.add('tried');
          body.appendChild(c);
        });
        if (last) { var d = document.createElement('div'); d.className = 'empty-note'; d.textContent = T(last); body.appendChild(d); }
      });
    });
  }
  // ---- the save button: three places the player fills by hand, besides the automatic save
  function slotText(s) {
    var ep = G.EPISODES.filter(function (e) { return e.id === s.ep; })[0], d = new Date(s.at), two = function (x) { return ('0' + x).slice(-2); };
    return { text: ep ? ep.title : s.ep, tag: (d.getMonth() + 1) + '/' + d.getDate() + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()), desc: tf('{0}　{1}　手がかり {2}', T(s.title), s.time, s.clues) };
  }
  G.saveMenu = function () {
    if (!rec || rp || !G.st || app.classList.contains('title')) return;
    var arm = 0;
    openModal('セーブ', null, function (body) {
      var top = document.createElement('div'); top.className = 'card'; top.innerHTML = '<p>' + esc(T('いまの場面を、そのまま残します。タイトルの「セーブから再開」で、ここにもどれます。')) + '</p>'; body.appendChild(top);
      G.slots().forEach(function (s, k) {
        var i = k + 1, t = s ? slotText(s) : null, c = document.createElement('div'); c.className = 'card pick slotcard';
        function draw(ask) { c.innerHTML = '<h4><span>' + i + T('．') + esc(T(t ? t.text : '（空き）')) + '</span><small>' + esc(t ? t.tag : '') + '</small></h4><p>' + esc(ask ? T('もう一度タップすると、上書きします') : t ? t.desc : T('ここにセーブする')) + '</p>'; c.classList.toggle('sel', !!ask); }
        draw(false);
        c.onclick = function () {
          if (s && arm !== i) { arm = i; Array.prototype.forEach.call(body.querySelectorAll('.slotcard'), function (o) { if (o !== c && o._draw) o._draw(false); }); draw(true); return; }
          var ok = G.writeSlot(i); closeModal(null); if (ok) SND.play('clue'); G.toast(ok ? 'セーブしました' : 'セーブできませんでした。ブラウザの設定で、保存が止められているようです');
        };
        c._draw = draw; body.appendChild(c);
      });
      var nt = document.createElement('div'); nt.className = 'empty-note'; nt.textContent = T('章の始めと調査の途中は、これとは別に自動でもセーブされます。'); body.appendChild(nt);
    });
  };
  $('save-btn').addEventListener('click', function () { SND.init(); G.saveMenu(); });
  G.menu = function () {
    return new Promise(function (resolve) {
      modalResolve = resolve;
      openModal('メニュー', null, function (body) {
        var items = [
          { t: tf('音：{0}', T(SND.isOn() ? 'オン' : 'オフ')), f: function () { SND.setOn(!SND.isOn()); saveOpts(); closeModal(null); } },
          { t: tf('文字の速さ：{0}', T(G.speed > 30 ? 'ゆっくり' : G.speed < 20 ? 'はやい' : 'ふつう')), f: function () { G.speed = G.speed > 30 ? 12 : G.speed < 20 ? 28 : 42; saveOpts(); closeModal(null); } },
          { t: 'これまでの文章を読み返す', f: function () { closeModal(null); HIST.open(); } },
          { t: 'セーブする', f: function () { closeModal(null); G.saveMenu(); } },
          { t: '手帳を見る', f: function () { closeModal(null); G.notebook({ free: true }); } },
          { t: G.lang === 'en' ? '言語：English' : '言語：日本語', f: function () { G.setLang(G.lang === 'en' ? 'ja' : 'en'); G.applyStatic(); closeModal(null); G.toast('言語を切り替えました'); } },
          { t: 'タイトルへ戻る（つづきから再開できます）', f: function () { closeModal(null); location.reload(); } }
        ];
        items.forEach(function (it) { var c = document.createElement('div'); c.className = 'card pick'; c.innerHTML = '<h4><span>' + esc(T(it.t)) + '</span></h4>'; c.onclick = it.f; body.appendChild(c); });
        var info = document.createElement('div'); info.className = 'card'; info.innerHTML = T('<p>ミッドナイト・コール（第1〜5話・シーズン1）\n電波：推理を間違えると1本減り、0本で放送事故（その推理のやり直し）。読まずに選んだ答えが違うと、2本減る。推理をひとつ終えると、少し戻る。\n手帳の「時刻表」：手がかりに出てくる時刻を、早い順に見られます。\nハガキ：困ったときのヒント。1話に3枚。\nセーブ：右上の「セーブ」で、好きな時に3つまで残せる。章の始めと調査の途中では、自動でも残る。どれもこの端末のこのブラウザの中だけに残り、サイトのデータを消すと消える。</p>'); body.appendChild(info);
        var about = document.createElement('div'); about.className = 'card about'; about.innerHTML = '<p>' + esc(G.copyright()) + '<br>' + esc(T('無断転載・再配布は禁止です。実況・スクリーンショットは歓迎します。')) + '</p>'; body.appendChild(about);
      });
    });
  };
  $('menu-btn').addEventListener('click', function () { SND.init(); G.menu(); });

  // ---------------------------------------------------------------- hints
  G.useHint = async function () {
    if (G.st.hints <= 0) { await G.n('ハガキはもう残っていない。自分の頭で考えるしかない。'); return; }
    var h = G.hintFn ? G.hintFn() : null;
    if (!h) { await G.n('今は、ハガキに頼るほどのことはなさそうだ。'); return; }
    var c = await G.choose([tf('ハガキを読む（残り{0}枚）', G.st.hints), 'やめておく']);
    if (c) return;
    G.st.hints--; G.st.hintsUsed++; G.drawSignal(); SND.play('page');
    await G.say(null, tf('【リスナーからのハガキ】\nペンネーム「{0}」\n{1}', T(h.from), T(h.text)), { label: 'ハガキ' });
  };

  // ---------------------------------------------------------------- deduction helpers
  function GameOver() { this.over = true; }
  G.GameOver = GameOver;
  G.damage = async function (line) {
    G.st.signal--; G.st.mistakes++; G.drawSignal();
    SND.play('wrong'); G.shake(); $('hud-signal').classList.remove('hit'); void $('hud-signal').offsetWidth; $('hud-signal').classList.add('hit');
    G.fx.static = 1; setTimeout(function () { G.fx.static = 0; }, 350);
    if (line) await G.say('ruka', line);
    if (G.st.signal <= 0) throw new GameOver();
  };
  // a wrong answer given faster than anyone could have read the clues is a wild guess: it costs one bar more, and Ruka says so.
  // Nobody who stops to look is touched by this, and a quick right answer is always fine.
  async function miss(line, quick) {
    var wild = await act('q', '', function () { return Promise.resolve(quick ? 1 : 0); });
    if (wild && G.st.signal > 1) G.st.signal--;
    await G.damage(line);
    if (wild) await G.say('ruka', '（……今のは、あてずっぽうだった。電波がよけいに乱れてしまう。手がかりを、ちゃんと読もう）', { label: '汐見ルカ（心の声）' });
  }
  function quickPick(t0, again) { return Date.now() - t0 < (again ? 1800 : 3000); }
  // run a deduction phase; on broadcast accident, restart it with full signal
  G.phase = async function (fn) {
    for (;;) {
      try {
        await fn();
        if (G.st.signal < 5) { G.st.signal = Math.min(5, G.st.signal + 2); G.drawSignal(); G.toast('電波が少し戻った'); }
        return;
      } catch (e) {
        if (!e || !e.over) throw e;
        G.songOff(); G.setScene('black'); G.fx.static = 2; SND.play('static');
        await G.caption('放送事故', 'BROADCAST ACCIDENT', 1800); G.fx.static = 0;
        await G.n('……電波が途切れた。推理を、はじめから組み立て直そう。');
        G.st.signal = 5; G.drawSignal();
      }
    }
  };
  // pick a clue until it is one of ok. Returns the id.
  // a short, fixed list of candidates: the clues that answer it (if found) + a few others.
  // Falls back to the whole notebook when the player has none of the answers yet.
  G.shortlist = function (ok, seed, size, prefer) {
    var have = G.st.clues.slice();
    var right = have.filter(function (id) { return ok.indexOf(id) >= 0; });
    if (!right.length) return null;
    function h(id) { var x = 7, t = seed + '|' + id; for (var i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) | 0; return x; }
    var rest = have.filter(function (id) { return right.indexOf(id) < 0; });
    var pref = rest.filter(function (id) { return prefer && prefer.indexOf(id) >= 0; }).sort(function (a, b) { return h(a) - h(b); });
    var others = rest.filter(function (id) { return pref.indexOf(id) < 0; }).sort(function (a, b) { return h(a) - h(b); });
    var n = Math.max(1, (size || 5) - right.length);
    var pick = right.concat(pref.slice(0, Math.min(pref.length, Math.ceil(n / 2))));
    pick = pick.concat(pref.concat(others).filter(function (id) { return pick.indexOf(id) < 0; }).slice(0, Math.max(0, right.length + n - pick.length)));
    return have.filter(function (id) { return pick.indexOf(id) >= 0; });
  };
  // the player closed the notebook to think: look around, ask for a postcard, or go back to the question
  async function pause(prompt) {
    for (;;) { G.prompt(prompt); var c = await G.choose([{ text: '答えを選ぶ' }].concat(helpers())); if (!c) return; await helped(c === 1 ? { note: true } : { hint: true }); }
  }
  G.presentAsk = async function (prompt, ok, wrongLine) {
    var tried = [];
    for (;;) {
      var t0 = Date.now(), id = await G.notebook({ mode: 'pick', prompt: prompt, only: G.shortlist(ok, prompt, 5), tried: tried });
      if (!id) { await pause(prompt); continue; }
      if (ok.indexOf(id) >= 0) { SND.play('right'); return id; }
      var qk = quickPick(t0, tried.length); tried.push(id);
      await miss(typeof wrongLine === 'function' ? wrongLine(id) : (wrongLine || 'それじゃない……。話が噛み合わない。'), qk);
    }
  };
  G.askChoice = async function (q, options, okIndex, wrongLine) {
    var tried = {};
    for (;;) {
      G.prompt(q);
      var t0 = Date.now(), c = await G.choose(options.map(function (o, i) { return tried[i] ? { text: o, cls: 'done', tag: 'ちがった', off: true } : o; }));
      if (Array.isArray(okIndex) ? okIndex.indexOf(c) >= 0 : c === okIndex) { SND.play('right'); return c; }
      var qk = Date.now() - t0 < 1500; tried[c] = true;
      await miss(wrongLine || '……違う。もう一度考えよう。', qk);
    }
  };
  // testimony battle. cfg: {who, lines:[{key,text}], pairs:{key:{ok:[ids], soft:{id:reply}, run}}, need:[keys], wrong:fn}
  // soft: a sensible clue that isn't enough yet. The witness answers it, and no signal is lost.
  // lead, ask, attack, broken: other words for a round that is not a testimony. A line may have its own speaker (who).
  G.testimony = async function (cfg) {
    var broken = {}, tried = {};
    for (;;) {
      if (cfg.need.every(function (k) { return broken[k]; })) return;
      G.prompt(cfg.lead || tf('【{0}】\n矛盾している証言を選び、手がかりをつきつけよう。', T(cfg.title)));
      var opts = cfg.lines.map(function (l) { return { text: l.text, cls: broken[l.key] ? 'broken' : '' }; });
      var i = await G.choose(opts.concat(helpers()));
      if (i >= cfg.lines.length) { await helped(i === cfg.lines.length ? { note: true } : { hint: true }); continue; }
      var L = cfg.lines[i];
      if (broken[L.key]) { await G.n(cfg.broken || 'この証言の嘘は、もう崩した。'); continue; }
      await G.say(L.who || cfg.who, L.text);
      var c = await G.choose([cfg.attack || 'つきつける', cfg.back || 'ほかの証言を見る']);
      if (c === 1) continue;
      var allOk = []; Object.keys(cfg.pairs).forEach(function (k) { if (!broken[k]) cfg.pairs[k].ok.filter(G.hasClue).slice(0, 2).forEach(function (x) { if (allOk.indexOf(x) < 0) allOk.push(x); }); });
      var nRight = allOk.length;   // at most two answers per statement, so the list stays short
      var t0 = Date.now(), id = await G.notebook({ mode: 'pick', prompt: tf(cfg.ask || '「{0}」\nこの証言とぶつかる手がかりは？', T(L.text)), only: G.shortlist(allOk, cfg.title, Math.min(6, Math.max(5, nRight + 2))), tried: tried[L.key] });
      if (!id) continue;
      var P = cfg.pairs[L.key];
      if (P && P.ok.indexOf(id) >= 0) { var r = await P.run(id); if (r !== false) { SND.play('right'); G.flash(); broken[L.key] = true; } }
      else {
        var qk = quickPick(t0, tried[L.key]); (tried[L.key] = tried[L.key] || []).push(id);
        if (P && P.soft && P.soft[id]) { await G.say(L.who || cfg.who, P.soft[id]); await G.say('ruka', '（……惜しい。目のつけどころは悪くない。でも、これだけでは崩せない）', { label: '汐見ルカ（心の声）' }); }
        else await miss(cfg.wrong ? cfg.wrong(L.key, id) : null, qk);
      }
    }
  };
  // final script builder. slots: [{label, kind:'person'|'choice'|'clue', options, ok:[...]}]
  G.scriptBuilder = async function (title, slots) {
    var vals = slots.map(function () { return null; }), wrongIdx = -1, fails = 0;
    for (;;) {
      G.prompt(tf('【{0}】\n空欄をすべて埋めて、放送しよう。', T(title)));
      var res = await act('b', title, function () {
        var P = openBox(), box = P.box;
        return new Promise(function (resolve) {
          function done(v) { if (!P.calm()) return; hideChoices(); resolve(v); }
          slots.forEach(function (s, i) {
            var b = document.createElement('button'); b.className = 'slot' + (vals[i] === null ? ' empty' : '') + (i === wrongIdx ? ' wrong' : '');
            var shown = T(vals[i] === null ? '（タップして選ぶ）' : (s.kind === 'clue' ? G.CLUES[vals[i]].name : s.options[vals[i]]));
            b.innerHTML = '<span class="lbl">' + (i + 1) + T('．') + esc(T(s.label)) + '</span><span class="val">' + esc(shown) + '</span>';
            b.onclick = function () { done({ slot: i }); }; box.appendChild(b);
          });
          goButton(box, 'この台本で放送する', vals.every(function (v) { return v !== null; }), '空欄が残っている', function () { done({ go: true }); });
          helperRow(box, done); revealChoices();
        });
      });
      if (await helped(res)) continue;
      if (res.slot !== undefined) {
        var s = slots[res.slot], v = null;
        if (s.kind === 'clue') {
          var others = []; slots.forEach(function (o) { if (o !== s && o.kind === 'clue') others = others.concat(o.ok); });
          v = await G.notebook({ mode: 'pick', title: s.label, prompt: s.label, only: G.shortlist(s.ok, title + s.label, 6, others) });
        }
        else v = await G.listModal(s.label, s.options.map(function (o) { return { text: o }; }));
        if (v !== null && v !== undefined) { vals[res.slot] = v; if (wrongIdx === res.slot) wrongIdx = -1; }
        continue;
      }
      if (res.go) {
        var bad = []; slots.forEach(function (o, k) { if (o.ok.indexOf(vals[k]) < 0) bad.push(k); });
        if (!bad.length) { SND.play('right'); return vals; }
        // the first time only how much of it holds together; after that, where it breaks
        if (++fails === 1 && bad.length < slots.length) { await G.damage(tf('……待って。話が噛み合わないところが、{0}つある。', bad.length)); continue; }
        wrongIdx = bad[0];
        await G.damage(tf('……待って。「{0}」のところで、話が噛み合わなくなる。', T(slots[bad[0]].label)));
      }
    }
  };
  function goButton(box, text, ready, why, fn) {
    var go = document.createElement('button'); go.textContent = T(text); go.className = ready ? 'go' : 'go done';
    go.onclick = function () { if (go.classList.contains('done')) G.toast(why); else fn(); }; box.appendChild(go); return go;
  }

  // ---------------------------------------------------------------- one way of thinking per episode
  // Every puzzle below: what is tapped inside it is recorded too (so a save keeps a half-filled sheet), a wrong answer costs one bar
  // and says in words what does not fit, and the sheet keeps what was filled in, even after a broadcast accident.
  var sheets = {};
  function sheet(title, make) { var k = G.ep + ':' + title; return sheets[k] || (sheets[k] = make()); }
  async function fill(kind, title, apply, live) { for (;;) { var r = replay(kind, title); if (!r) break; if (r.v.t === undefined) return r.v; apply(r.v.t); } var v = await live(); note(kind, title, v); return v; }

  // ep1: a table. rows: [{name, ans:[1,0,..], wrong}], cols: [text]. 1 = ○, 0 = ×
  G.grid = async function (cfg) {
    var S = sheet(cfg.title, function () { return { v: cfg.rows.map(function () { return cfg.cols.map(function () { return -1; }); }), fails: 0, mark: null }; }), MARK = { '-1': '－', '1': '○', '0': '×' };
    function apply(t) { S.v[t[0]][t[1]] = t[2]; if (S.mark && S.mark[0] === t[0] && S.mark[1] === t[1]) S.mark = null; }
    for (;;) {
      G.prompt(cfg.lead);
      var a = await fill('g', cfg.title, apply, function () {
        var P = openBox(), box = P.box, tb = document.createElement('div'), go = null; tb.className = 'grid'; tb.style.gridTemplateColumns = '5.2em repeat(' + cfg.cols.length + ', 1fr)';
        function full() { return S.v.every(function (r) { return r.every(function (x) { return x >= 0; }); }); }
        return new Promise(function (resolve) {
          function done(v) { if (!P.calm()) return; hideChoices(); resolve(v); }
          function cell(txt, cls) { var d = document.createElement('div'); d.className = cls; d.textContent = T(txt); tb.appendChild(d); }
          cell('', 'h'); cfg.cols.forEach(function (c) { cell(c, 'h'); });
          cfg.rows.forEach(function (R, r) {
            cell(R.name, 'n');
            cfg.cols.forEach(function (c, k) {
              var b = document.createElement('button'); b.setAttribute('aria-label', T(R.name) + ' ' + T(c));
              function draw() { b.textContent = MARK[S.v[r][k]]; b.className = 'cell' + (S.v[r][k] < 0 ? ' empty' : '') + (S.mark && S.mark[0] === r && S.mark[1] === k ? ' wrong' : ''); }
              draw(); b.onclick = function () { if (!P.calm()) return; SND.play('page'); var t = [r, k, S.v[r][k] === 1 ? 0 : 1]; apply(t); note('g', cfg.title, { t: t }); draw(); go.classList.toggle('done', !full()); };
              tb.appendChild(b);
            });
          });
          box.appendChild(tb); go = goButton(box, cfg.go || 'この表で考える', full(), 'まだ埋まっていないところがある', function () { done({ go: true }); });
          helperRow(box, done); revealChoices();
        });
      });
      if (await helped(a)) continue;
      var bad = null; cfg.rows.forEach(function (R, r) { R.ans.forEach(function (x, k) { if (!bad && S.v[r][k] !== x) bad = [r, k]; }); });
      if (!bad) { SND.play('right'); return; }
      if (++S.fails >= 3) S.mark = bad;
      await G.damage(cfg.rows[bad[0]].wrong);
    }
  };

  // ep2: put what happened in order. items: [{id, text}], one of them (decoy) did not happen. rules: [[first, then, line]]
  G.order = async function (cfg) {
    var S = sheet(cfg.title, function () { return { q: [] }; }), need = cfg.items.length - 1;
    function apply(id) { var at = S.q.indexOf(id); if (at >= 0) S.q.splice(at, 1); else if (S.q.length < need) S.q.push(id); }
    for (;;) {
      G.prompt(cfg.lead);
      var a = await fill('o', cfg.title, apply, function () {
        var P = openBox(), box = P.box, go = null, all = [];
        return new Promise(function (resolve) {
          function done(v) { if (!P.calm()) return; hideChoices(); resolve(v); }
          function draw() { all.forEach(function (x) { var at = S.q.indexOf(x.id); x.b.className = 'ord' + (at >= 0 ? ' sel' : ''); x.b.firstChild.textContent = at >= 0 ? at + 1 : '・'; }); if (go) go.classList.toggle('done', S.q.length < need); }
          cfg.items.forEach(function (it) {
            var b = document.createElement('button'); b.innerHTML = '<b></b><span>' + esc(T(it.text)) + '</span>'; all.push({ id: it.id, b: b });
            b.onclick = function () { if (!P.calm()) return; if (S.q.indexOf(it.id) < 0 && S.q.length >= need) { G.toast('もう選び終えている。外すには、もう一度タップ'); return; } SND.play('page'); apply(it.id); note('o', cfg.title, { t: it.id }); draw(); };
            box.appendChild(b);
          });
          go = goButton(box, cfg.go || 'この順番で話す', false, tf('{0}つ選んで、順番をつけよう', need), function () { done({ go: true }); }); draw();
          helperRow(box, done); revealChoices();
        });
      });
      if (await helped(a)) continue;
      if (S.q.indexOf(cfg.decoy) >= 0) { await G.damage(cfg.decoyLine); continue; }
      var br = cfg.rules.filter(function (r) { return S.q.indexOf(r[0]) > S.q.indexOf(r[1]); })[0];
      if (!br) { SND.play('right'); return; }
      await G.damage(br[2]);
    }
  };

  // ep3: two clues that prove something only together. One comes from a, the other from b. half: {id: line} for a near miss
  G.pairAsk = async function (prompt, cfg) {
    var fails = 0;
    for (;;) {
      var t0 = Date.now(), v = await G.notebook({ mode: 'pick', multi: 2, title: '二つを合わせる', prompt: prompt, only: G.shortlist(cfg.a.concat(cfg.b), prompt, 7, Object.keys(cfg.half || {})) });
      if (!v) { await pause(prompt); continue; }
      function hit(list) { return v.filter(function (x) { return list.indexOf(x) >= 0; }); }
      var ha = hit(cfg.a), hb = hit(cfg.b);
      if (ha.length && hb.length) { SND.play('right'); return [ha[0], hb[0]]; }
      var qk = quickPick(t0, fails); fails++;
      var other = v.filter(function (x) { return cfg.a.indexOf(x) < 0 && cfg.b.indexOf(x) < 0; }), sp = other.filter(function (x) { return cfg.half && cfg.half[x]; })[0];
      if (!ha.length && !hb.length && !(sp && fails > 1)) await miss(cfg.wrong, qk);
      else await miss(sp ? cfg.half[sp] : (cfg.same || '……片方は合っている。でも、これだけではまだ足りない。'), qk);
    }
  };

  // ep4: where was the car at each time? Tap a time, then a place on the map. places: [{id, name, x, y}], slots: [{label, ok:[ids], wrong}]
  G.route = async function (cfg) {
    var S = sheet(cfg.title, function () { return { v: cfg.slots.map(function () { return null; }), at: 0 }; });
    function apply(t) { S.v[t[0]] = t[1]; var nx = S.v.indexOf(null); S.at = nx >= 0 ? nx : t[0]; }
    function map() { G.patchScene({ places: cfg.places.map(function (p) { return { id: p.id, x: p.x, y: p.y, n: S.v.map(function (v, i) { return v === p.id ? i + 1 : 0; }).filter(Boolean).join('') }; }) }); }
    for (;;) {
      G.setScene(cfg.scene, {}); map(); G.prompt(cfg.lead);
      var a = await fill('r', cfg.title, apply, function () {
        var P = openBox(), box = P.box, go = null, sl = [];
        return new Promise(function (resolve) {
          function done(v) { if (!P.calm()) return; mapTap = null; hideChoices(); resolve(v); }
          function draw() { sl.forEach(function (b, i) { b.className = 'slot rt' + (S.v[i] === null ? ' empty' : '') + (i === S.at ? ' sel' : ''); b.lastChild.textContent = S.v[i] === null ? '？' : T(cfg.places.filter(function (p) { return p.id === S.v[i]; })[0].name); }); if (go) go.classList.toggle('done', S.v.indexOf(null) >= 0); map(); }
          function put(id) { if (!P.calm()) return; SND.play('page'); var t = [S.at, id]; apply(t); note('r', cfg.title, { t: t }); draw(); }
          cfg.slots.forEach(function (s, i) { var b = document.createElement('button'); b.innerHTML = '<span class="lbl">' + (i + 1) + T('．') + esc(T(s.label)) + '</span><span class="val"></span>'; b.onclick = function () { if (!P.calm()) return; SND.play('page'); S.at = i; draw(); }; sl.push(b); box.appendChild(b); });
          var row = document.createElement('div'); row.className = 'row places';
          cfg.places.forEach(function (p) { var b = document.createElement('button'); b.innerHTML = '<b>' + p.id + '</b>' + esc(T(p.short || p.name)); b.onclick = function () { put(p.id); }; row.appendChild(b); }); box.appendChild(row);
          mapTap = function (x, y) { var best = null, bd = 16; cfg.places.forEach(function (p) { var d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }); if (best) put(best.id); };
          go = goButton(box, cfg.go || 'この道すじで話す', false, 'まだ場所を決めていない時刻がある', function () { done({ go: true }); }); draw();
          helperRow(box, done); revealChoices();
        });
      });
      if (await helped(a)) continue;
      var bad = -1; cfg.slots.forEach(function (s, i) { if (bad < 0 && s.ok.indexOf(S.v[i]) < 0) bad = i; });
      if (bad < 0) { SND.play('right'); return; }
      S.at = bad; await G.damage(cfg.slots[bad].wrong);
    }
  };

  // ep5: correct an article. parts: strings, or {id, text}. fixes: {id: {ok, to, soft, wrong, line}}, keep: {id: line said when a true phrase is doubted}
  G.proof = async function (cfg) {
    var S = sheet(cfg.title, function () { return { fixed: {}, tried: {}, left: 0 }; }), pool = [];
    Object.keys(cfg.fixes).forEach(function (k) { cfg.fixes[k].ok.concat(Object.keys(cfg.fixes[k].soft || {})).forEach(function (c) { if (pool.indexOf(c) < 0) pool.push(c); }); });
    for (;;) {
      G.prompt(cfg.lead);
      var a = await act('p', cfg.title, function () {
        var P = openBox(), box = P.box, tx = document.createElement('div'); tx.className = 'proof';
        return new Promise(function (resolve) {
          function done(v) { if (!P.calm()) return; hideChoices(); resolve(v); }
          cfg.parts.forEach(function (p) {
            if (typeof p === 'string') { tx.appendChild(document.createTextNode(T(p))); return; }
            var b = document.createElement('button'), F = S.fixed[p.id]; b.className = 'ph' + (F ? ' fixed' : '');
            b.innerHTML = F ? '<s>' + esc(T(p.text)) + '</s><i>' + esc(T(cfg.fixes[p.id].to)) + '</i>' : esc(T(p.text));
            b.setAttribute('data-ph', p.id); b.onclick = function () { done({ ph: p.id }); }; tx.appendChild(b);
          });
          box.appendChild(tx); goButton(box, '直し終えた', true, '', function () { done({ go: true }); });
          helperRow(box, done); revealChoices();
        });
      });
      if (await helped(a)) continue;
      if (a.go) {
        if (Object.keys(cfg.fixes).every(function (k) { return S.fixed[k]; })) { SND.play('right'); return; }
        S.left++; await G.damage(S.left < 3 ? cfg.missing : cfg.fixes[Object.keys(cfg.fixes).filter(function (k) { return !S.fixed[k]; })[0]].nudge); continue;
      }
      if (S.fixed[a.ph]) { await G.n('ここは、もう直した。'); continue; }
      var part = cfg.parts.filter(function (p) { return p.id === a.ph; })[0], F = cfg.fixes[a.ph], tr = S.tried[a.ph] = S.tried[a.ph] || [];
      var t0 = Date.now(), id = await G.notebook({ mode: 'pick', title: '記事を直す', prompt: tf('「{0}」\nここは事実とちがう。そう言える手がかりは？', T(part.text)), only: G.shortlist(pool, cfg.title, 7), tried: tr });
      if (!id) continue;
      if (F && F.ok.indexOf(id) >= 0) { S.fixed[a.ph] = 1; SND.play('right'); G.flash(); for (var q = 0; q < F.line.length; q++) await G.say('ruka', F.line[q], cfg.voice); continue; }
      var qk = quickPick(t0, tr.length); tr.push(id);
      if (F && F.soft && F.soft[id]) { await G.say('ruka', F.soft[id], { label: '汐見ルカ（心の声）' }); continue; }
      await miss(F ? F.wrong : cfg.keep[a.ph], qk);
    }
  };

  // ---------------------------------------------------------------- investigation hub
  // cfg: {locs:{id:{name, scene, state(), spots()}}, start, deduce: async()=>bool, hint}
  // a moment with no puzzle in it: the player only decides how Ruka behaves. opts: [[button, [who, line, options], ...], ...]
  G.mood = async function (q, opts) {
    G.prompt(q);
    var i = await G.choose(opts.map(function (o) { return o[0]; }), null, q);
    for (var k = 1; k < opts[i].length; k++) {
      var l = opts[i][k];
      if (l[0] === 'think') await G.say('ruka', l[1], { label: '汐見ルカ（心の声）' }); else await G.say(l[0], l[1], l[2]);
    }
    return i;
  };
  // something that happens once in the middle of an investigation, when ready() says so
  G.once = function (flag, ready, run) { return async function () { if (G.flag(flag) || !ready()) return false; G.flag(flag, true); await run(); return true; }; };
  G.explore = async function (cfg) {
    var loc = cfg.start;
    $('nav').classList.remove('hidden');
    $('nav').querySelector('[data-nav=move]').textContent = T(cfg.leave ? (Object.keys(cfg.locs).length === 1 ? '外へ出る' : '移動・外へ') : '移動');
    function enter(id) {
      var L = cfg.locs[id]; loc = id;
      G.setScene(L.scene, L.state ? L.state() : {});
      G.spots = (L.spots() || []).filter(function (s) { return !s.hidden || !s.hidden(); });
    }
    enter(loc);
    try {
      for (;;) {
        var L = cfg.locs[loc];
        G.spots = (L.spots() || []).filter(function (s) { return !s.hidden || !s.hidden(); });
        var showDeduce = cfg.deduce && (!cfg.deduceVisible || cfg.deduceVisible());
        $('nav-deduce').classList.toggle('hidden', !showDeduce);
        $('nav-deduce').classList.toggle('attn', !!(cfg.deduceReady && cfg.deduceReady()));
        G.saveMid();
        G.prompt(tf('〔{0}〕\n画面をタップして調べよう。', T(L.name)));
        var a, spots = G.spots, ra = await act('x', loc, function () { return new Promise(function (r) { actionResolver = r; }).then(function (v) { return v.type === 'spot' ? { type: 'spot', id: v.spot.id } : { type: v.type }; }); });
        a = { type: ra.type, spot: ra.type === 'spot' ? spots.filter(function (s) { return s.id === ra.id; })[0] : null };
        if (a.type === 'spot' && !a.spot) continue;   // recorded in an older version, where this place was different
        if (a.type === 'spot') {
          var key = G.scene + ':' + a.spot.id; var first = !G.seen[key]; G.seen[key] = true;
          if (await a.spot.run(first) === 'again') delete G.seen[key];   // not finished with this yet
          if (cfg.beat && await cfg.beat()) enter(loc); if (cfg.done && cfg.done()) break;
        } else if (a.type === 'move' && cfg.leave) {
          var lids = Object.keys(cfg.locs);
          if (lids.length === 1) { SND.play('door'); break; }
          var lp = await G.listModal('移動する', lids.map(function (k) { return { text: cfg.locs[k].name, tag: k === loc ? 'いまここ' : '' }; }).concat([{ text: cfg.leaveLabel || '外へ出る' }]));
          if (lp === null || lp === undefined) continue;
          SND.play('door'); if (lp === lids.length) break; enter(lids[lp]);
        } else if (a.type === 'move') {
          var ids = Object.keys(cfg.locs).filter(function (k) { return !cfg.locs[k].locked || !cfg.locs[k].locked(); });
          var pick = await G.listModal('移動する', ids.map(function (k) { return { text: cfg.locs[k].name, tag: k === loc ? 'いまここ' : '', desc: cfg.locs[k].desc || '' }; }));
          if (pick !== null && pick !== undefined) { SND.play('door'); enter(ids[pick]); }
        } else if (a.type === 'note') { await G.notebook(); }
        else if (a.type === 'hint') { await G.useHint(); }
        else if (a.type === 'deduce') { if (await cfg.deduce()) break; enter(loc); }
      }
    } finally { actionResolver = null; G.spots = []; $('nav').classList.add('hidden'); }
  };
  // several of those moments, one at a time
  G.beats = function (list) { return async function () { for (var i = 0; i < list.length; i++) if (await list[i]()) return true; return false; }; };
  // a close look at one thing. The player searches the picture; nothing is marked until three taps have missed.
  // cfg: {scene, state, lead, spots: [{id, r, run, extra}], leave}. true when everything that matters was found.
  G.look = async function (cfg) {
    var found = {}, key = cfg.scene + '|' + cfg.lead, miss = 0;
    function left() { return cfg.spots.filter(function (s) { return !found[s.id] && !s.extra; }); }
    for (;;) {
      G.setScene(cfg.scene, Object.assign({}, cfg.state || {})); G.prompt(cfg.lead);
      var a = await act('k', key, function () {
        var P = openBox(), box = P.box;
        return new Promise(function (resolve) {
          function done(v) { mapTap = null; G.spots = []; hideChoices(); resolve(v); }
          function glint() { if (miss >= 3) G.spots = left().map(function (s) { return { id: 'look.' + s.id, r: s.r, mark: [Math.round(s.r[0] + s.r[2] / 2), Math.round(s.r[1] + s.r[3] / 2)] }; }); }
          mapTap = function (x, y) {
            if (!P.calm()) return;
            var hit = cfg.spots.filter(function (s) { var q = s.r; return !found[s.id] && x >= q[0] - 4 && x <= q[0] + q[2] + 4 && y >= q[1] - 4 && y <= q[1] + q[3] + 4; })[0];
            if (hit) { SND.play('page'); done({ id: hit.id }); return; }
            miss++; G.toast(miss === 3 ? '……あのあたりが、気になる' : '変わったところはない'); glint();
          };
          G._look = { cfg: cfg, tap: function (id) { SND.play('page'); done({ id: id }); } };
          var b = document.createElement('button'); b.className = 'back'; b.textContent = T(cfg.leave || (left().length ? '見るのをやめる' : 'もう、十分だ')); b.onclick = function () { if (P.calm()) done({ stop: true }); }; box.appendChild(b);
          glint(); revealChoices();
        });
      });
      G._look = null;
      if (a.stop) return !left().length;
      var S = cfg.spots.filter(function (s) { return s.id === a.id; })[0]; if (!S) continue;
      found[S.id] = 1; await S.run();
      if (!left().length && !cfg.spots.some(function (s) { return !found[s.id]; })) return true;
    }
  };
  // questions to one person. topics(): [{t, run, hidden}]. more.show: {clue: what they say when they are shown it}, more.dflt: what they say to anything else
  G.talkMenu = async function (who, topics, more) {
    var heard = G.st.flags['heard_' + who] || {}, shown = G.st.flags['shown_' + who] || {}; more = more || {};
    for (;;) {
      var vis = topics().filter(function (x) { return !x.hidden || !x.hidden(); });
      var opts = vis.map(function (x) { return { text: x.t, cls: heard[x.t] ? 'done' : '', tag: heard[x.t] ? '済' : '' }; });
      if (more.show) opts.push({ text: '手がかりを見せる', cls: 'show' });
      opts.push({ text: 'もどる', cls: vis.every(function (x) { return heard[x.t]; }) ? 'back attn' : 'back' });
      G.prompt(tf('{0}に、何を聞く？', T(G.CHARS[who].name)));
      var c = await G.choose(opts);
      if (c === opts.length - 1) break;
      if (c < vis.length) { heard[vis[c].t] = true; G.st.flags['heard_' + who] = heard; await vis[c].run(); if (more.back) more.back(); continue; }
      var id = await G.showTo(who, more);
      if (!id) continue;
      shown[id] = true; G.st.flags['shown_' + who] = shown;
      if (more.show[id]) await more.show[id](); else await G.say(who, more.dflt[Object.keys(shown).length % more.dflt.length]);
      if (more.back) more.back();
    }
  };
  G.showTo = function (who, more) { return G.notebook({ mode: 'pick', title: '手がかりを見せる', only: G.st.clues.filter(function (c) { return (more.show || {})[c] || G.CLUES[c].cat === '物'; }), prompt: tf('{0}に、何を見せる？', T(G.CHARS[who].name)) }); };
  // who or what bothers Ruka most, before the search: no answer is wrong. Kept, so that the end of the episode can come back to it
  G.hunch = async function (q, opts) { var i = await G.mood(q, opts); G.st.flags.hunch = i + 1; return i; };
  G.isSeen = function (scene, id) { return !!G.seen[scene + ':' + id]; };


  // ---------------------------------------------------------------- walking (side-scrolling street)
  // cfg: {scene, worldW, start, spots:[{id, x (where Ruka stops), r:[x,y,w,h] world, mark, face, run, exit}], prompt}
  G._walkTap = function (x, y) {
    var st = G.walkState; if (!st) return;
    st.hold = 0;
    if (y <= MM_Y + 6 && x >= MM_X0 - 4 && x <= MM_X1 + 4) {   // tap on the position strip: go straight there
      var mx = Math.max(8, Math.min(st.worldW - 8, (x - MM_X0) / (MM_X1 - MM_X0) * st.worldW));
      st.queued = { type: 'go' }; st.target = mx; st.moving = true; SND.init(); return;
    }
    var wx = x + st.camX, hit = null;
    for (var i = 0; i < st.spots.length; i++) { var q = st.spots[i].r; if (wx >= q[0] - 3 && wx <= q[0] + q[2] + 3 && y >= q[1] - 3 && y <= q[1] + q[3] + 3) hit = st.spots[i]; }
    var tx = hit ? hit.x : Math.max(8, Math.min(st.worldW - 8, wx));
    if (!hit && x < 16) tx = 8;                       // tap near the left edge: walk to the far left
    if (!hit && x > 144) tx = st.worldW - 8;          // tap near the right edge: walk to the far right
    st.queued = hit ? { type: 'spot', spot: hit } : { type: 'go' };
    st.target = tx; st.moving = Math.abs(tx - st.rx) > 0.5;
    SND.init();
  };
  G.walk = async function (cfg) {
    var st = { worldW: cfg.worldW, rx: cfg.start, target: cfg.start, dir: 1, camX: Math.max(0, Math.min(cfg.worldW - 160, cfg.start - 80)), moving: false, spots: cfg.spots, queued: null };
    Object.assign(st, cfg.state || {});
    function enterWalk() { G.setScene(cfg.scene, st); G.walkState = st; G.spots = cfg.spots.filter(function (s) { return !s.hidden || !s.hidden(); }); st.spots = G.spots; }
    enterWalk();
    try {
      for (;;) {
        enterWalk();
        if (cfg.nav) {
          G.saveMid();
          $('nav').classList.remove('hidden');
          $('nav').querySelector('[data-nav=move]').textContent = T('移動');
          $('nav-deduce').classList.toggle('hidden', !cfg.deduce);
          $('nav-deduce').classList.toggle('attn', !!(cfg.deduceReady && cfg.deduceReady()));
        }
        G.prompt(cfg.prompt);
        var a = null, rw = replay('w', cfg.scene);
        if (rw) {
          a = rw.v.nav ? { type: 'nav', nav: rw.v.nav } : { type: 'spot', spot: st.spots.filter(function (s) { return s.id === rw.v.id; })[0] };
          if (a.type === 'spot' && !a.spot) continue;
          if (a.spot) { st.rx = st.target = a.spot.x; st.camX = Math.max(0, Math.min(st.worldW - 160, st.rx - 80)); }
        } else {
          G.walkInputOn = true;
          await new Promise(function (r) { st.onArrive = r; });
          a = st.queued; st.queued = null; st.hold = 0;
          if (a && a.type === 'spot') note('w', cfg.scene, { id: a.spot.id }); else if (a && a.type === 'nav') note('w', cfg.scene, { nav: a.nav });
        }
        if (a && a.type === 'nav') {
          G.walkInputOn = false;
          if (a.nav === 'note') await G.notebook();
          else if (a.nav === 'hint') await G.useHint();
          else if (a.nav === 'deduce' && cfg.deduce) { if (await cfg.deduce()) break; }
          else if (a.nav === 'move') await G.n('行きたい場所をタップすると、ルカがそこまで歩きます。');
          continue;
        }
        if (!a || a.type !== 'spot') continue;
        G.walkInputOn = false;
        var sp = a.spot; if (sp.face) st.dir = sp.face;
        G.seen[cfg.scene + ':' + sp.id] = true;
        var keepNav = cfg.nav; if (keepNav) $('nav').classList.add('hidden');
        G.walkState = null;
        var res = await sp.run();
        if (res === 'again') delete G.seen[cfg.scene + ':' + sp.id];
        if (cfg.beat) await cfg.beat();
        if ((sp.exit && res !== 'stay') || res === 'exit') break;
      }
    } finally { G.walkInputOn = false; G.walkState = null; G.spots = []; $('nav').classList.add('hidden'); }
  };

  // ---------------------------------------------------------------- title & boot
  G.EPISODES = [];
  G.registerEpisode = function (ep) { G.EPISODES.push(ep); };
  G.applyStatic = function () {
    document.documentElement.lang = G.lang;
    document.title = T('ミッドナイト・コール ―霧ヶ浦灯台FM事件録―');
    var nav = $('nav'); if (nav) {
      nav.querySelector('[data-nav=move]').textContent = T('移動');
      nav.querySelector('[data-nav=note]').textContent = T('手帳');
      var hb = nav.querySelector('[data-nav=hint]'); if (hb && hb.firstChild) hb.firstChild.nodeValue = T('ハガキ') + ' ';
      $('nav-deduce').textContent = T('推理する');
    }
    $('hud-title').textContent = T('ミッドナイト・コール');
    $('modal-close').textContent = T('とじる');
    $('menu-btn').setAttribute('aria-label', T('メニュー')); $('save-btn').textContent = T('セーブ'); HIST.label();
  };
  // copyright holder: change in this one place
  G.COPYRIGHT_HOLDER = 'Team Nishitsuji';
  G.COPYRIGHT_YEAR = '2026';
  G.copyright = function () { return '\u00a9 ' + G.COPYRIGHT_YEAR + ' ' + G.COPYRIGHT_HOLDER + '. All rights reserved.'; };
  // an episode whose story has been rewritten can't go on from the middle of the old one: say so, and begin again
  function isOld(ep, st) { return (st.rev || 1) !== (ep.rev || 1); }
  function rewritten(ep) { return G.listModal(ep.title, [{ text: 'はじめから', desc: 'この話は、筋を書き直しました。前の記録のつづきからは遊べないので、最初からになります。' }]); }
  // a finished episode: from the first line, from a fork, or only to read. Gives null for going back
  async function again(ep, st) {
    for (;;) {
      var list = [], go = [];
      if (st && st.chapter !== 'end') { list.push({ text: 'つづきから', desc: st.mid && st.mid === st.chapter ? '調査の途中から再開します' : '章のはじめから再開します' }); go.push({ st: st }); }
      list.push({ text: 'はじめから' }); go.push({});
      (ep.forks || []).forEach(function (f) { var r = G.forkRec(f.id); if (!r) return; list.push({ text: '分かれ道から', tag: HIST.seen(f.id).length >= f.ways ? 'どちらの道も見た' : 'まだ見ていない道があります', desc: f.name }); go.push({ rec: r }); });
      if (HIST.has(ep.id)) { list.push({ text: '前に読んだ文章を読み返す' }); go.push('read'); }
      var c = await G.listModal(ep.title, list, st && st.chapter !== 'end' ? 'はじめから、または分かれ道から遊ぶと、途中の記録は書きかわります。' : null);
      if (c === null || c === undefined) return null;
      if (go[c] === 'read') { await new Promise(function (r) { HIST.onclose = r; if (!HIST.open(ep.id)) r(); }); continue; }
      return go[c];
    }
  }
  G.boot = function () {
    // first launch: choose the language before anything else
    var chosen = null; try { chosen = localStorage.getItem('midnightcall.lang'); } catch (e) { }
    if (chosen !== 'ja' && chosen !== 'en' && !G._langPicked) {
      G.applyStatic(); app.classList.add('title'); G.setScene('title', {});
      var lp = document.createElement('div'); lp.id = 'langpick';
      lp.innerHTML = '<div class="q">言語を選んでください<br>Choose your language</div>';
      [['ja', '日本語'], ['en', 'English']].forEach(function (L) {
        var b = document.createElement('button'); b.textContent = L[1]; b.setAttribute('data-lang', L[0]);
        if (G.lang === L[0]) b.className = 'guess';
        b.onclick = function () { G._langPicked = true; G.setLang(L[0]); try { SND.init(); SND.play('page'); } catch (e) { } lp.remove(); G.boot(); };
        lp.appendChild(b);
      });
      var nt = document.createElement('div'); nt.className = 'note'; nt.textContent = 'あとでタイトル画面から変えられます / You can change this later on the title screen'; lp.appendChild(nt);
      app.appendChild(lp);
      return;
    }
    G.applyStatic();
    app.classList.add('title'); G.setScene('title', {});
    var m = document.createElement('div'); m.id = 'titlemenu';
    m.innerHTML = '<div class="sub">' + T('霧ヶ浦灯台FM事件録') + '</div>';
    var lg = document.createElement('div'); lg.className = 'langsw';
    [['ja', '日本語'], ['en', 'English']].forEach(function (L) { var b = document.createElement('button'); b.textContent = L[1]; b.className = G.lang === L[0] ? 'on' : ''; b.onclick = function (e) { e.stopPropagation(); if (G.lang === L[0]) return; G.setLang(L[0]); m.remove(); G.boot(true); }; lg.appendChild(b); });
    m.appendChild(lg);
    G.EPISODES.forEach(function (ep, i) {
      var saved = G.load(ep.id);
      var b = document.createElement('button');
      if (i > 0 && !G.isCleared(G.EPISODES[i - 1].id) && !saved && !G.isCleared(ep.id)) {
        b.className = 'locked'; b.disabled = true; b.setAttribute('aria-disabled', 'true');
        b.innerHTML = esc(T(ep.title)) + '<small>' + esc(tf('第{0}話をクリアすると遊べます', i)) + '</small>';
        m.appendChild(b); return;
      } b.innerHTML = esc(T(ep.title)) + '<small>' + esc(T(ep.sub)) + (saved && saved.chapter ? T(isOld(ep, saved) ? '　（書き直しました）' : '　（つづきから）') : G.isCleared(ep.id) ? T('　（クリア済み）') : '') + '</small>';
      b.onclick = async function () {
        var st = saved && saved.chapter ? saved : null;
        if (G.isCleared(ep.id) && !(st && isOld(ep, st))) { m.style.display = 'none'; var g = await again(ep, st); m.style.display = ''; if (!g) return; if (g.rec) start(ep, JSON.parse(g.rec.base), g.rec); else start(ep, g.st || G.fresh(ep.rev)); return; }
        if (st && isOld(ep, st)) { m.style.display = 'none'; var go = await rewritten(ep); m.style.display = ''; if (go !== 0) return; st = null; }
        if (st) {
          m.style.display = 'none';
          var c = await G.listModal(ep.title, [{ text: 'つづきから', desc: st.mid && st.mid === st.chapter ? '調査の途中から再開します' : '章のはじめから再開します' }, { text: 'はじめから' }]);
          m.style.display = '';
          if (c === null || c === undefined) return;
          if (c === 1) st = null;
        }
        start(ep, st || G.fresh(ep.rev));
      };
      m.appendChild(b);
    });
    if (G.slots().some(Boolean)) {
      var lb = document.createElement('button'); lb.id = 'load-btn'; lb.innerHTML = esc(T('セーブから再開')) + '<small>' + esc(T('自分でセーブした場面にもどる')) + '</small>';
      lb.onclick = async function () {
        m.style.display = 'none'; var all = G.slots();
        var c = await G.listModal('セーブから再開', all.map(function (s, i) { var t = s ? slotText(s) : null; return { text: (i + 1) + T('．') + T(t ? t.text : '（空き）'), tag: t ? t.tag : '', desc: t ? t.desc : '', off: !s }; }), 'ここから始めると、その話の「つづきから」も、この場面からになります。');
        m.style.display = ''; var s = c === null || c === undefined ? null : all[c]; if (!s) return;
        var ep = G.EPISODES.filter(function (e) { return e.id === s.ep; })[0]; if (!ep) return; var base = JSON.parse(s.base);
        if (isOld(ep, base)) { m.style.display = 'none'; var go = await rewritten(ep); m.style.display = ''; if (go === 0) start(ep, G.fresh(ep.rev)); return; }
        start(ep, base, s);
      };
      m.insertBefore(lb, lg.nextSibling);
    }
    if (HIST.ends().length) {
      var eb = document.createElement('button'); eb.id = 'ends-btn'; eb.innerHTML = esc(T('見た結末')) + '<small>' + HIST.ends().length + ' / 3</small>'; eb.onclick = async function () { m.style.display = 'none'; await HIST.showEnds(); m.style.display = ''; }; m.appendChild(eb);
    }
    var nt = document.createElement('div'); nt.className = 'note'; nt.innerHTML = T('タップで文章を送ります。音が出ます。<br>遊ぶ時間のめやす：第1話 約30〜35分／第2〜5話 約20〜25分'); m.appendChild(nt);
    var cr = document.createElement('div'); cr.className = 'copyright'; cr.textContent = G.copyright(); m.appendChild(cr);
    app.appendChild(m);
    // first play in a browser: suggest "add to home screen" once
    var standalone = false; try { standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) { }
    var A2HS = 'midnightcall.a2hs.v1', shown = null; try { shown = localStorage.getItem(A2HS); } catch (e) { }
    if (!standalone && !shown) {
      try { localStorage.setItem(A2HS, '1'); } catch (e) { }
      m.style.display = 'none';
      G.homeHint().then(function () { m.style.display = ''; });
    }
    function start(ep, st, log) { m.remove(); app.classList.remove('title'); begin(ep, st, log); }
  };
  // an episode begins: from its first line, from the record of a chapter, or from a save
  function begin(ep, st, log) {
      openRead(ep.id); SND.init(); SND.ambient(true);
      G.ep = ep.id; G.chapters = ep.chapters; G.CHARS = ep.chars; G.PEOPLE = ep.people; G.CLUES = ep.clues;
      if (log && log.scene && log.scene[0] !== 'title') G.setScene(log.scene[0], log.scene[1]); else G.setScene('black', {});
      if (st.chapter) HIST.resume(ep.id, st.hn, log && log.slot); else HIST.begin(ep.id); HIST.show(true); HIST.label();
      G.st = st; G.seen = st.seen || (st.seen = {}); G.drawSignal(); G.setTime(st.time || ep.startTime || '23:30'); G.setOnAir(!!st.onAir);
      G.run(st.chapter, log);
  }
  // another ending than the last one. fork: where the way parted; miss: what was passed by without a choice [question, seen, not seen]. The record goes back to the fork, so "continue" begins there
  G.badEnd = async function (id, fork, why, miss) {
    G.hintFn = null; if (miss) HIST.fork(fork, miss[0], 1, miss.slice(1)); var a = await HIST.ended(id, why), r = G.forkRec(fork); if (r) HIST.put(saveKey(r.ep), r.base); return { end: id, next: a === 'again' ? r : null };
  };
  // the result page at the end of every episode
  G.result = async function (thanks, ending) {
    var m = G.st.mistakes, h = G.st.hintsUsed;
    var rank = (m === 0 && h === 0) ? 'S　名DJ' : (m <= 2 ? 'A　敏腕DJ' : (m <= 5 ? 'B　新人DJ' : 'C　見習いDJ'));
    await G.n(tf('【結果】\n推理のミス：{0}回\nハガキ（ヒント）：{1}枚\n手がかり：{2} / {3}\n\nランク：{4}', m, h, G.st.clues.length, Object.keys(G.CLUES).length, T(rank)), { nolog: true });
    await G.n(thanks, { nolog: true });
    if (ending) { await HIST.ended(ending); G.clearSave(); HIST.flush(); location.reload(); return; }
    G.clearSave(); HIST.flush();
    await choose0(['タイトルへ戻る']);
    location.reload();
  };
  // the picture left over from the chapter before, without its people and other live parts
  function plain(o) { var r = {}; for (var k in o) if (/^(string|number|boolean)$/.test(typeof o[k])) r[k] = o[k]; return r; }
  G.run = async function (fromId, log) {
    var idx = 0;
    if (fromId) G.chapters.forEach(function (c, i) { if (c.id === fromId) idx = i; });
    for (var i = idx; i < G.chapters.length; i++) {
      var C = G.chapters[i];
      if (G.st.chapter !== C.id) { G.st.mid = null; HIST.head(C.title); }
      G.st.chapter = C.id; G.save();
      rec = { base: JSON.stringify(G.st), log: [], scene: [G.scene, plain(G.sceneState)] }; if (rp) endReplay();
      if (log && log.log && log.log.length) { rp = { log: log.log, i: 0, otherLang: log.lang !== G.lang }; SND.hush = true; app.classList.add('loading'); }
      if (C.fork && !G.st.mid) HIST.keep(C.fork, JSON.stringify({ ep: G.ep, ch: C.id, title: C.title || '', time: G.st.time, clues: G.st.clues.length, at: 0, lang: G.lang, scene: rec.scene, base: rec.base, log: [] }));
      log = null;
      if (C.id === 'end') G.markCleared(G.ep);
      G.setTitle(C.title || 'ミッドナイト・コール');
      var to = await C.fn(), at = -1; if (C.id === 'end') return; if (typeof to === 'string') G.chapters.forEach(function (c, k) { if (c.id === to) at = k; });
      if (to && to.end) { HIST.off(); if (!to.next) { location.reload(); return; } var ep = G.EPISODES.filter(function (e) { return e.id === to.next.ep; })[0]; begin(ep, JSON.parse(to.next.base), to.next); return; }
      if (at >= 0) i = at - 1;   // a chapter can name the one that follows it; else it is the next in the list
    }
  };
})();
