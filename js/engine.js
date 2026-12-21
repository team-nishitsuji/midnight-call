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
  G.newState = function () {
    return { chapter: null, clues: [], newClues: {}, clueText: {}, people: {}, flags: {}, signal: 5, hints: 3, mistakes: 0, hintsUsed: 0, time: '23:58', onAir: false, seen: {} };
  };
  G.save = function () { try { localStorage.setItem(saveKey(G.ep), JSON.stringify(G.st)); } catch (e) { } };
  var CLEAR_KEY = 'midnightcall.cleared.v1';
  G.clearedList = function () { try { var a = JSON.parse(localStorage.getItem(CLEAR_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  G.isCleared = function (ep) { if (G.clearedList().indexOf(ep) >= 0) return true; var s = G.load(ep); return !!(s && s.chapter === 'end'); };
  G.markCleared = function (ep) { var a = G.clearedList(); if (a.indexOf(ep) < 0) { a.push(ep); try { localStorage.setItem(CLEAR_KEY, JSON.stringify(a)); } catch (e) { } } };
  G.load = function (ep) { try { var s = localStorage.getItem(saveKey(ep)); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
  G.clearSave = function (ep) { try { localStorage.removeItem(saveKey(ep || G.ep)); } catch (e) { } };
  // progress inside an investigation is saved too, so closing the browser there loses nothing
  G.saveMid = function () { if (!G.st || !G.ep) return; G.st.seen = G.seen; G.st.mid = G.st.chapter; G.save(); };
  G.resumed = function () { return !!(G.st && G.st.mid && G.st.mid === G.st.chapter); };
  G.flag = function (k, v) { if (v === undefined) return !!G.st.flags[k]; G.st.flags[k] = v; };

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
      if (C.tl) { C.tl.forEach(function (e) { var mm = /^(\d+):(\d+)/.exec(e[0]); out.push({ min: (+mm[1]) * 60 + (+mm[2]), text: e[1], src: C.name }); }); return; }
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
  G.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  G.flash = function (purple) { var f = $('flash'); f.className = ''; void f.offsetWidth; f.className = 'go' + (purple ? ' purple' : ''); };
  G.shake = function () { var s = $('stage'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); };
  G.staticFx = async function (ms, amt) { G.fx.static = amt || 1; SND.play('static'); await G.wait(ms || 400); G.fx.static = 0; };
  G.toast = function (msg) { var t = $('toast'); t.textContent = T(msg); t.classList.remove('hidden'); t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; clearTimeout(G._tt); G._tt = setTimeout(function () { t.classList.add('hidden'); }, 2300); };
  G.caption = async function (main, sub, ms) {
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
  var actionResolver = null;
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
  G.say = function (who, text, opt) {
    opt = opt || {};
    hideChoices(); $('dialog').classList.remove('compact'); app.classList.add('talking');
    if (who && G.PEOPLE[who] && G.st && !(who in G.st.people)) G.st.people[who] = '';
    setFace(who, opt);
    if (opt.sfx) SND.play(opt.sfx);
    if (opt.shake) G.shake();
    if (opt.flash) G.flash(opt.flash === 'purple');
    var tokens = parse(T(text)), n = 0, line = $('line'), next = $('next'), step = G.lang === 'en' ? 2 : 1;
    next.classList.remove('show'); line.innerHTML = '';
    return new Promise(function (resolve) {
      var done = false, timer = null;
      function finish() { done = true; clearInterval(timer); line.innerHTML = html(tokens, tokens.length); next.classList.add('show'); }
      if (opt.instant) finish(); else {
        timer = setInterval(function () {
          n += step; line.innerHTML = html(tokens, n);
          if (who && n % 2 === 0 && !opt.silent) SND.play('blip');
          if (n >= tokens.length) finish();
        }, G.speed);
      }
      if (opt.noWait) { finish(); resolve(); return; }
      tapResolver = function () {
        SND.init();
        if (!done) { finish(); SND.play('skip'); return; }
        tapResolver = null; next.classList.remove('show'); SND.play('advance'); resolve();
      };
    });
  };
  G.n = function (text, opt) { return G.say(null, text, opt); };
  G.prompt = function (text) { app.classList.remove('talking'); $('dialog').classList.add('compact'); setFace(null); $('line').innerHTML = html(parse(T(text)), 9999); $('next').classList.remove('show'); };

  // ---------------------------------------------------------------- choices
  function hideChoices() { $('choices').classList.add('hidden'); $('choices').innerHTML = ''; app.classList.remove('choosing'); $('stage').style.height = ''; $('stage').classList.remove('fit'); }
  G.hideChoices = hideChoices;
  G.choose = function (opts, q) {
    var box = $('choices'); box.innerHTML = ''; box.classList.remove('hidden'); app.classList.add('choosing');
    if (q) { var d = document.createElement('div'); d.className = 'q'; d.textContent = T(q); box.appendChild(d); }
    return new Promise(function (resolve) {
      opts.forEach(function (o, i) {
        if (typeof o === 'string') o = { text: o };
        if (o.hidden) return;
        var b = document.createElement('button'); b.innerHTML = esc(T(o.text)) + (o.tag ? '<span class="tag">' + esc(T(o.tag)) + '</span>' : '');
        if (o.cls) b.className = o.cls;
        if (o.off) b.disabled = true;
        b.addEventListener('click', function () { SND.init(); SND.play('page'); hideChoices(); resolve(i); });
        box.appendChild(b);
      });
      revealChoices();
    });
  };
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
  G.notebook = function (opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      modalResolve = resolve;
      var pick = opts.mode === 'pick';
      openModal(pick ? (opts.title || 'つきつける手がかりを選ぶ') : '手帳', pick ? ['手がかり'] : ['手がかり', '時刻表', '人物'], function (body, tab) {
        if (!pick && tab === 1) { timelineTab(body); return; }
        if (tab === 0) {
          if (opts.prompt) { var p = document.createElement('div'); p.className = 'card'; p.innerHTML = '<p>' + esc(T(opts.prompt)) + '</p>'; body.appendChild(p); }
          var list = (opts.only || G.st.clues).slice().reverse();
          if (opts.only) { var sn = document.createElement('div'); sn.className = 'empty-note'; sn.textContent = tf('手帳から、候補を{0}つにしぼった', opts.only.length); body.appendChild(sn); }
          if (!list.length) { body.innerHTML += '<div class="empty-note">' + T('まだ何も記録していない') + '</div>'; }
          list.forEach(function (id) {
            var no = pick && opts.tried && opts.tried.indexOf(id) >= 0, c = clueCard(id, pick, no);
            if (pick && !no) c.addEventListener('click', function () { SND.play('page'); closeModal(id); });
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
      }, pick && opts.cancel !== false ? function (f) { var b = document.createElement('button'); b.className = 'btn'; b.textContent = T('やめる'); b.onclick = function () { closeModal(null); }; f.appendChild(b); } : null);
    });
  };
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
  G.listModal = function (title, items) {
    return new Promise(function (resolve) {
      modalResolve = resolve;
      openModal(title, null, function (body) {
        items.forEach(function (it, i) {
          var c = document.createElement('div'); c.className = 'card pick';
          c.innerHTML = '<h4><span>' + esc(T(it.text)) + '</span><small>' + esc(T(it.tag || '')) + '</small></h4>' + (it.desc ? '<p>' + esc(T(it.desc)) + '</p>' : '');
          c.addEventListener('click', function () { SND.play('page'); closeModal(i); });
          body.appendChild(c);
        });
      });
    });
  };
  G.menu = function () {
    return new Promise(function (resolve) {
      modalResolve = resolve;
      openModal('メニュー', null, function (body) {
        var items = [
          { t: tf('音：{0}', T(SND.isOn() ? 'オン' : 'オフ')), f: function () { SND.setOn(!SND.isOn()); saveOpts(); closeModal(null); } },
          { t: tf('文字の速さ：{0}', T(G.speed > 30 ? 'ゆっくり' : G.speed < 20 ? 'はやい' : 'ふつう')), f: function () { G.speed = G.speed > 30 ? 12 : G.speed < 20 ? 28 : 42; saveOpts(); closeModal(null); } },
          { t: '手帳を見る', f: function () { closeModal(null); G.notebook(); } },
          { t: G.lang === 'en' ? '言語：English' : '言語：日本語', f: function () { G.setLang(G.lang === 'en' ? 'ja' : 'en'); G.applyStatic(); closeModal(null); G.toast('言語を切り替えました'); } },
          { t: 'タイトルへ戻る（つづきから再開できます）', f: function () { closeModal(null); location.reload(); } }
        ];
        items.forEach(function (it) { var c = document.createElement('div'); c.className = 'card pick'; c.innerHTML = '<h4><span>' + esc(T(it.t)) + '</span></h4>'; c.onclick = it.f; body.appendChild(c); });
        var info = document.createElement('div'); info.className = 'card'; info.innerHTML = T('<p>ミッドナイト・コール（第1〜5話・シーズン1）\n電波：推理を間違えると1本減り、0本で放送事故（その推理のやり直し）。推理をひとつ終えると、少し戻る。\n手帳の「時刻表」：手がかりに出てくる時刻を、早い順に見られます。\nハガキ：困ったときのヒント。1話に3枚。\nセーブ：章の始めと、調査の途中で自動。</p>'); body.appendChild(info);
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
  G.presentAsk = async function (prompt, ok, wrongLine) {
    var tried = [];
    for (;;) {
      var id = await G.notebook({ mode: 'pick', prompt: prompt, only: G.shortlist(ok, prompt, 5), tried: tried });
      if (!id) { await G.n(T(prompt) + T('\n（手帳から手がかりを選ぼう）')); continue; }
      if (ok.indexOf(id) >= 0) { SND.play('right'); return id; }
      tried.push(id);
      await G.damage(typeof wrongLine === 'function' ? wrongLine(id) : (wrongLine || 'それじゃない……。話が噛み合わない。'));
    }
  };
  G.askChoice = async function (q, options, okIndex, wrongLine) {
    var tried = {};
    for (;;) {
      G.prompt(q);
      var c = await G.choose(options.map(function (o, i) { return tried[i] ? { text: o, cls: 'done', tag: 'ちがった', off: true } : o; }));
      if (Array.isArray(okIndex) ? okIndex.indexOf(c) >= 0 : c === okIndex) { SND.play('right'); return c; }
      tried[c] = true;
      await G.damage(wrongLine || '……違う。もう一度考えよう。');
    }
  };
  // testimony battle. cfg: {who, lines:[{key,text}], pairs:{key:{ok:[ids], soft:{id:reply}, run}}, need:[keys], wrong:fn}
  // soft: a sensible clue that isn't enough yet. The witness answers it, and no signal is lost.
  G.testimony = async function (cfg) {
    var broken = {}, tried = {};
    for (;;) {
      if (cfg.need.every(function (k) { return broken[k]; })) return;
      G.prompt(tf('【{0}】\n矛盾している証言を選び、手がかりをつきつけよう。', T(cfg.title)));
      var opts = cfg.lines.map(function (l) { return { text: l.text, cls: broken[l.key] ? 'broken' : '' }; });
      opts.push({ text: '手帳を見る', cls: 'done' });
      var i = await G.choose(opts);
      if (i === cfg.lines.length) { await G.notebook(); continue; }
      var L = cfg.lines[i];
      if (broken[L.key]) { await G.n('この証言の嘘は、もう崩した。'); continue; }
      await G.say(cfg.who, L.text);
      var c = await G.choose(['つきつける', 'ほかの証言を見る']);
      if (c === 1) continue;
      var allOk = []; Object.keys(cfg.pairs).forEach(function (k) { if (!broken[k]) cfg.pairs[k].ok.filter(G.hasClue).slice(0, 2).forEach(function (x) { if (allOk.indexOf(x) < 0) allOk.push(x); }); });
      var nRight = allOk.length;   // at most two answers per statement, so the list stays short
      var id = await G.notebook({ mode: 'pick', prompt: tf('「{0}」\nこの証言とぶつかる手がかりは？', T(L.text)), only: G.shortlist(allOk, cfg.title, Math.min(6, Math.max(5, nRight + 2))), tried: tried[L.key] });
      if (!id) continue;
      var P = cfg.pairs[L.key];
      if (P && P.ok.indexOf(id) >= 0) { var r = await P.run(id); if (r !== false) { SND.play('right'); G.flash(); broken[L.key] = true; } }
      else {
        (tried[L.key] = tried[L.key] || []).push(id);
        if (P && P.soft && P.soft[id]) { await G.say(cfg.who, P.soft[id]); await G.say('ruka', '（……惜しい。目のつけどころは悪くない。でも、これだけでは崩せない）', { label: '汐見ルカ（心の声）' }); }
        else await G.damage(cfg.wrong ? cfg.wrong(L.key, id) : null);
      }
    }
  };
  // final script builder. slots: [{label, kind:'person'|'choice'|'clue', options, ok:[...]}]
  G.scriptBuilder = async function (title, slots) {
    var vals = slots.map(function () { return null; }), wrongIdx = -1;
    for (;;) {
      G.prompt(tf('【{0}】\n空欄をすべて埋めて、放送しよう。', T(title)));
      var box = $('choices'); box.innerHTML = ''; box.classList.remove('hidden'); app.classList.add('choosing');
      var res = await new Promise(function (resolve) {
        slots.forEach(function (s, i) {
          var b = document.createElement('button'); b.className = 'slot' + (vals[i] === null ? ' empty' : '') + (i === wrongIdx ? ' wrong' : '');
          var shown = T(vals[i] === null ? '（タップして選ぶ）' : (s.kind === 'clue' ? G.CLUES[vals[i]].name : s.options[vals[i]]));
          b.innerHTML = '<span class="lbl">' + (i + 1) + T('．') + esc(T(s.label)) + '</span><span class="val">' + esc(shown) + '</span>';
          b.onclick = function () { resolve({ slot: i }); }; box.appendChild(b);
        });
        var go = document.createElement('button'); go.textContent = T('この台本で放送する'); go.style.textAlign = 'center';
        if (vals.some(function (v) { return v === null; })) { go.className = 'done'; go.onclick = function () { G.toast('空欄が残っている'); }; }
        else go.onclick = function () { resolve({ go: true }); };
        box.appendChild(go);
        var nb = document.createElement('button'); nb.textContent = T('手帳を見る'); nb.className = 'done'; nb.style.textAlign = 'center';
        nb.onclick = function () { resolve({ note: true }); }; box.appendChild(nb); revealChoices();
      });
      hideChoices();
      if (res.note) { await G.notebook(); continue; }
      if (res.slot !== undefined) {
        var s = slots[res.slot], v = null;
        if (s.kind === 'clue') {
          var others = []; slots.forEach(function (o) { if (o !== s && o.kind === 'clue') others = others.concat(o.ok); });
          v = await G.notebook({ mode: 'pick', title: s.label, prompt: s.label, only: G.shortlist(s.ok, title + s.label, 5, others) });
        }
        else v = await G.listModal(s.label, s.options.map(function (o) { return { text: o }; }));
        if (v !== null && v !== undefined) { vals[res.slot] = v; if (wrongIdx === res.slot) wrongIdx = -1; }
        continue;
      }
      if (res.go) {
        var bad = -1;
        for (var k = 0; k < slots.length; k++) if (slots[k].ok.indexOf(vals[k]) < 0) { bad = k; break; }
        if (bad < 0) { SND.play('right'); return vals; }
        wrongIdx = bad;
        await G.damage(tf('……待って。「{0}」のところで、話が噛み合わなくなる。', T(slots[bad].label)));
      }
    }
  };

  // ---------------------------------------------------------------- investigation hub
  // cfg: {locs:{id:{name, scene, state(), spots()}}, start, deduce: async()=>bool, hint}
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
        var a = await new Promise(function (r) { actionResolver = r; });
        if (a.type === 'spot') {
          var key = G.scene + ':' + a.spot.id; var first = !G.seen[key]; G.seen[key] = true;
          await a.spot.run(first);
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
        G.walkInputOn = true;
        await new Promise(function (r) { st.onArrive = r; });
        var a = st.queued; st.queued = null; st.hold = 0;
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
    $('menu-btn').setAttribute('aria-label', T('メニュー'));
  };
  // copyright holder: change in this one place
  G.COPYRIGHT_HOLDER = 'Team Nishitsuji';
  G.COPYRIGHT_YEAR = '2026';
  G.copyright = function () { return '\u00a9 ' + G.COPYRIGHT_YEAR + ' ' + G.COPYRIGHT_HOLDER + '. All rights reserved.'; };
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
      } b.innerHTML = esc(T(ep.title)) + '<small>' + esc(T(ep.sub)) + (saved && saved.chapter ? T('　（つづきから）') : G.isCleared(ep.id) ? T('　（クリア済み）') : '') + '</small>';
      b.onclick = async function () {
        var st = saved && saved.chapter ? saved : null;
        if (st) {
          m.style.display = 'none';
          var c = await G.listModal(ep.title, [{ text: 'つづきから', desc: st.mid && st.mid === st.chapter ? '調査の途中から再開します' : '章のはじめから再開します' }, { text: 'はじめから' }]);
          m.style.display = '';
          if (c === null || c === undefined) return;
          if (c === 1) st = null;
        }
        start(ep, st || G.newState());
      };
      m.appendChild(b);
    });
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
    function start(ep, st) {
      SND.init(); SND.ambient(true); m.remove(); app.classList.remove('title');
      G.ep = ep.id; G.chapters = ep.chapters; G.CHARS = ep.chars; G.PEOPLE = ep.people; G.CLUES = ep.clues;
      G.st = st; G.seen = st.seen || (st.seen = {}); G.drawSignal(); G.setTime(st.time || ep.startTime || '23:30'); G.setOnAir(!!st.onAir);
      G.run(st.chapter);
    }
  };
  // the result page at the end of every episode
  G.result = async function (thanks) {
    var m = G.st.mistakes, h = G.st.hintsUsed;
    var rank = (m === 0 && h === 0) ? 'S　名DJ' : (m <= 2 ? 'A　敏腕DJ' : (m <= 5 ? 'B　新人DJ' : 'C　見習いDJ'));
    await G.n(tf('【結果】\n推理のミス：{0}回\nハガキ（ヒント）：{1}枚\n手がかり：{2} / {3}\n\nランク：{4}', m, h, G.st.clues.length, Object.keys(G.CLUES).length, T(rank)));
    await G.n(thanks);
    G.clearSave();
    await G.choose(['タイトルへ戻る']);
    location.reload();
  };
  G.run = async function (fromId) {
    var idx = 0;
    if (fromId) G.chapters.forEach(function (c, i) { if (c.id === fromId) idx = i; });
    for (var i = idx; i < G.chapters.length; i++) {
      var C = G.chapters[i];
      if (G.st.chapter !== C.id) { G.st.mid = null; }
      G.st.chapter = C.id; G.save();
      if (C.id === 'end') G.markCleared(G.ep);
      G.setTitle(C.title || 'ミッドナイト・コール');
      await C.fn();
    }
  };
})();
