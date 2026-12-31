/* 読み返し（4作共通） — the text so far, kept on this device, and the forks of the story.
   Entries: ['h', heading] ['l', name, text] ['m', text] ['n', text] ['p', text on paper] ['c', chosen] ['f', id, question, chosen index, [options]] ['x', note] ['z', ending, what led to it]
   The same file is used by all four games. Anything a game needs to change goes through HIST.setup(). */
window.HIST = (function () {
  'use strict';
  var H = {}, E = [], run = '', ep = null, dirty = false, timer = null, mute = 0, box = null, FK = null;
  var o = { key: 'game', T: function (s) { return s; }, fmt: null, color: null, name: null, blocked: null, right: 48, ends: [], done: null };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) { } }
  function raw(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function T(s) { return o.T(s); }
  function hk(e) { return o.key + '.hist.' + e + '.v1'; }

  // ------------------------------------------------------------------ keeping it
  // The text must never be the reason why a save fails: when the device is full, older texts go first.
  H.put = function (k, v) {
    if (raw(k, v)) return true;
    var mine = ep ? hk(ep) : '', all = [];
    try { for (var i = 0; i < localStorage.length; i++) { var n = localStorage.key(i); if (n && /\.hist\..*\.v1$/.test(n) && n !== mine && n !== k) all.push(n); } } catch (e) { }
    while (all.length) { drop(all.pop()); if (raw(k, v)) return true; }
    if (mine && k !== mine) { drop(mine); return raw(k, v); }
    return false;
  };
  H.flush = function () { clearTimeout(timer); timer = null; if (!dirty || !ep) return; dirty = false; H.put(hk(ep), JSON.stringify({ v: 1, r: run, e: E })); };
  function touch() { dirty = true; if (!timer && ep) timer = setTimeout(H.flush, 4000); }
  function read(k) { try { var q = JSON.parse(get(k) || 'null'); return q && q.v === 1 && q.e instanceof Array ? q : null; } catch (e) { return null; } }
  H.len = function () { return E.length; };
  H.run = function () { return run; };
  H.list = function () { return E; };
  H.has = function (e) { var q = e === ep ? { e: E } : read(hk(e)); return !!(q && q.e.length > 1); };
  function newRun() { return Math.floor(Math.random() * 1e9).toString(36) + E.length.toString(36); }
  // a story begins from the first line
  H.begin = function (e) { ep = e; E = []; run = newRun(); dirty = true; H.flush(); };
  // a story goes on from a record. mark: what H.mark() gave when the record was made. slot: the place the record was copied to, if any
  H.resume = function (e, mark, slot) {
    H.flush(); var q = slot ? read(hk('slot' + slot)) : null, a = read(hk(e));
    if (!q || !mark || q.r !== mark.r) q = a;
    ep = e; E = [];
    if (mark && q && q.r === mark.r && q.e.length >= mark.n) { E = q.e.slice(0, mark.n); run = mark.r; }
    else { run = newRun(); E = [['x', 'ここより前の文章は、残っていません。']]; }
    dirty = true; H.flush();
  };
  H.mark = function () { return { r: run, n: E.length }; };
  H.cut = function (n) { if (n < E.length) { E.length = n; touch(); } };
  H.toSlot = function (i, mark) { H.flush(); H.put(hk('slot' + i), JSON.stringify({ v: 1, r: run, e: mark && mark.r === run ? E.slice(0, mark.n) : E })); };
  H.off = function () { H.flush(); ep = null; E = []; };
  H.mute = function (v) { mute = v ? 1 : 0; };
  function add(x) {
    if (mute || !ep || !x[x.length - 1]) return; var l = E[E.length - 1];
    if (l && l[0] === x[0] && x[0] !== 'f' && JSON.stringify(l) === JSON.stringify(x)) return;
    E.push(x); touch();
  }
  H.head = function (t) { if (t) add(['h', t]); };
  H.line = function (who, t) { add(['l', who, t]); };
  H.inner = function (t) { add(['m', t]); };
  H.narr = function (t) { add(['n', t]); };
  H.paper = function (t) { add(['p', t]); };
  H.chose = function (t) { add(['c', t]); };
  H.fork = function (id, q, i, list) { add(['f', id, q, i, list]); seen(id, i); };
  ['pagehide', 'beforeunload'].forEach(function (n) { window.addEventListener(n, H.flush); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) H.flush(); });

  // ------------------------------------------------------------------ the forks: which ways have been seen, and the record at each fork
  function fk() { return o.key + '.forks.v1'; }
  function forks() { if (!FK) { try { FK = JSON.parse(get(fk()) || '{}') || {}; } catch (e) { FK = {}; } } return FK; }
  function seen(id, i) { var a = forks(), f = a[id] = a[id] || {}; f.s = f.s || []; if (f.s.indexOf(i) < 0) f.s.push(i); f.l = i; H.put(fk(), JSON.stringify(a)); }
  H.ways = function () { var a = forks(), o = {}; Object.keys(a).forEach(function (k) { if (a[k].l !== undefined) o[k] = a[k].l + 1; }); return o; };   // the way last taken at each fork: 1, 2, ...
  H.seen = function (id) { return ((forks()[id] || {}).s || []).slice(); };
  H.keep = function (id, rec) { var a = forks(), f = a[id] = a[id] || {}; f.rec = rec; H.put(fk(), JSON.stringify(a)); };
  H.kept = function (id) { return (forks()[id] || {}).rec || null; };
  H.reread = function () { FK = null; EN = null; };

  // ------------------------------------------------------------------ the endings. o.ends: [{id, name, title}, ...]; the first is the one that finishes the story. o.done(): the story has been finished before
  var EN = null, card = null;
  function ek() { return o.key + '.ends.v1'; }
  function ends() { if (!EN) { try { EN = JSON.parse(get(ek()) || '[]'); } catch (e) { } if (!(EN instanceof Array)) EN = []; } return EN; }
  function endOf(id) { return o.ends.filter(function (e) { return e.id === id; })[0]; }
  H.ends = function () { var a = ends(); return o.ends.filter(function (e, i) { return a.indexOf(e.id) >= 0 || (!i && o.done && o.done()); }).map(function (e) { return e.id; }); };
  H.endCount = function () { return T('見た結末') + '　' + H.ends().length + ' / ' + o.ends.length; };
  function dots(now) { var a = H.ends(); return '<div class="d">' + o.ends.map(function (e) { return '<i class="' + (a.indexOf(e.id) >= 0 ? 'on' : '') + (e.id === now ? ' now' : '') + '"></i>'; }).join('') + '</div><div class="c">' + esc(H.endCount()) + '</div>'; }
  function endHead(e) { return '<div class="n' + (e === o.ends[0] ? ' g' : '') + '">' + esc(T(e.name)) + '</div><div class="t">' + esc(T(e.title)) + '</div>'; }
  function sheet(html, bs, res) {
    if (card) card.remove(); var t0 = Date.now(), d = card = document.createElement('div'); d.id = 'endcard'; d.innerHTML = '<div class="in">' + html + '<div class="b"></div></div>';
    bs.forEach(function (b, i) { var e = document.createElement('button'); e.textContent = T(b.text); if (b.cls) e.className = b.cls; e.onclick = function () { if (Date.now() - t0 < 700) return; if (o.sound) o.sound(); if (b.read) { H.open(); return; } card.remove(); card = null; res(i); }; d.querySelector('.b').appendChild(e); });
    document.body.appendChild(d); d.scrollTop = 0;
  }
  // an ending has been reached: it is counted, kept in the text, and shown. why: the choice that led here. Resolves 'again' (from the fork) or 'title'
  H.ended = function (id, why) {
    var e = endOf(id), a = ends(), good = e === o.ends[0]; if (a.indexOf(id) < 0) { a.push(id); H.put(ek(), JSON.stringify(a)); }
    add(['z', id, why || ' ']); H.flush();
    return new Promise(function (res) {
      sheet('<div class="k">' + esc(T('結末')) + '</div>' + endHead(e) + dots(id) + (why ? '<div class="w"><small>' + esc(T('ここで、道が変わった')) + '</small><p>' + fmt(why) + '</p></div>' : '') + (good && H.ends().length < o.ends.length ? '<p class="p">' + esc(T('ほかの結末もあります。タイトルの最後の話を開いて、「分かれ道から」を選ぶと、すぐに見に行けます。')) + '</p>' : ''),
        (good ? [{ text: 'タイトルへもどる', cls: 'main' }] : [{ text: '分かれ道から、やり直す', cls: 'main' }, { text: 'タイトルへもどる' }]).concat([{ text: 'これまでの文章を読み返す', cls: 'sub', read: 1 }]), function (i) { res(good || i ? 'title' : 'again'); });
    });
  };
  // the endings seen so far, from the title
  H.showEnds = function () {
    var a = H.ends(); return new Promise(function (res) {
      sheet('<div class="k">' + esc(T('見た結末')) + '</div>' + dots() + o.ends.map(function (e) { var on = a.indexOf(e.id) >= 0; return '<div class="r' + (on ? ' on' : '') + '">' + (on ? endHead(e) : '<div class="n">' + esc(T('？？？')) + '</div><div class="t">' + esc(T('まだ見ていない')) + '</div>') + '</div>'; }).join('') +
        (a.length < o.ends.length ? '<p class="p">' + esc(T('最後の話の「分かれ道から」で、ちがう道を選ぶと、ほかの結末に着きます。')) + '</p>' : ''), [{ text: 'もどる', cls: 'main' }], res);
    });
  };
  H.cardOpen = function () { return !!card; };

  // ------------------------------------------------------------------ showing it
  var CSS = '#hist-btn{position:absolute;top:calc(env(safe-area-inset-top) + 5px);z-index:5;background:#111114;color:#85858d;border:1px solid #37373f;height:30px;width:62px;padding:0;font:inherit;font-size:12px;letter-spacing:.02em;cursor:pointer;touch-action:manipulation}' +
    '#hist-btn:active{background:#25252b}#app.title #hist-btn,#hist-btn.off{display:none}' +
    '#hist{position:fixed;inset:0;z-index:40;background:#08080a;color:#e6e6ea;display:flex;justify-content:center;font-family:var(--font)}' +
    '#hist .in{width:100%;max-width:520px;display:flex;flex-direction:column;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}' +
    '#hist .top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-bottom:1px solid #37373f;font-size:14px;letter-spacing:.08em;min-height:34px}' +
    '#hist .top button{background:none;color:#c4c4cb;border:1px solid #4d4d56;padding:6px 9px;font:inherit;font-size:12px;letter-spacing:.02em;cursor:pointer}' +
    '#hist .list{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:6px 14px 18px;scrollbar-color:#37373f transparent}' +
    '#hist .foot{padding:9px 12px 12px;border-top:1px solid #37373f}#hist .foot button{width:100%;background:#16161a;color:#fbfbfc;border:1px solid #85858d;padding:13px;font:inherit;font-size:15px;cursor:pointer}' +
    '#hist .e{margin:0 0 13px;font-size:15px;line-height:1.75;word-break:break-word}#hist .e .who{display:block;font-size:11px;color:#85858d;letter-spacing:.08em;line-height:1.5}#hist .e .who i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px}' +
    '#hist .e.m{color:#b4b4bd;padding-left:10px;border-left:1px dashed #4d4d56}#hist .e.n{color:#c9c9d0}#hist .e em{font-style:normal;color:#fbfbfc;border-bottom:1px solid #85858d}#hist .e .p{color:#b77cf0}' +
    '#hist .e.h{margin:22px 0 14px;font-size:12px;color:#85858d;letter-spacing:.14em;display:flex;align-items:center;gap:9px}#hist .e.h::before,#hist .e.h::after{content:"";flex:1;height:1px;background:#37373f}' +
    '#hist .e.p{border:1px solid #4d4d56;background:#111114;padding:9px 11px;font-size:14px}#hist .e.c{color:#fbfbfc;text-align:right;font-size:14px}#hist .e.c small,#hist .fk small{color:#85858d;font-size:11px;margin-right:7px}' +
    '#hist .e.x{color:#85858d;font-size:12px;text-align:center}' +
    '#hist .fk{border:1px solid #b77cf0;padding:10px 12px 11px;margin:18px 0;font-size:14px;line-height:1.7}#hist .fk .t,.forktag{font-size:11px;letter-spacing:.18em;color:#b77cf0}#hist .fk p{margin:3px 0 7px;color:#c9c9d0}' +
    '#hist .fk div.w{border:1px solid #37373f;padding:6px 9px;margin-top:5px;color:#85858d;display:flex;justify-content:space-between;align-items:center;gap:10px}#hist .fk div.w.on{border-color:#fbfbfc;color:#fbfbfc}#hist .fk div.w small{order:2;flex:none;margin:0}#hist .fk div.w.on small{color:#b77cf0}' +
    '#hist .z{border:1px solid #fbfbfc;padding:12px 12px 13px;margin:22px 0;text-align:center;font-size:14px;line-height:1.7}#hist .z p{margin:7px 0 0;color:#c9c9d0;text-align:left}' +
    '#endcard{position:fixed;inset:0;z-index:38;background:#08080a;color:#e6e6ea;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:var(--font)}' +
    '#endcard .in{box-sizing:border-box;min-height:100%;max-width:460px;margin:0 auto;display:flex;flex-direction:column;justify-content:center;padding:calc(env(safe-area-inset-top) + 22px) 20px calc(env(safe-area-inset-bottom) + 20px);text-align:center;line-height:1.7}' +
    '#endcard .k{font-size:12px;letter-spacing:.3em;color:#85858d;margin-bottom:10px}#endcard .n,#hist .z .n{font-size:13px;letter-spacing:.16em;color:#e0776c}#endcard .n.g,#hist .z .n.g{color:#ecc868}#endcard .t{font-size:21px;color:#fbfbfc;line-height:1.5;margin-top:2px}#hist .z .t{font-size:17px;color:#fbfbfc}' +
    '#endcard .d{display:flex;justify-content:center;gap:10px;margin:18px 0 6px}#endcard .d i{width:11px;height:11px;border:1px solid #85858d;transform:rotate(45deg)}#endcard .d i.on{background:#c9c9d0;border-color:#c9c9d0}#endcard .d i.now{background:#fbfbfc;border-color:#fbfbfc;box-shadow:0 0 0 3px #37373f}#endcard .c{font-size:12px;color:#b4b4bd}' +
    '#endcard .w{border:1px solid #b77cf0;padding:9px 12px 10px;margin:20px 0 0;text-align:left;font-size:14px}#endcard .w small{color:#b77cf0;font-size:11px;letter-spacing:.14em}#endcard .w p{margin:3px 0 0}#endcard .p{font-size:12px;color:#b4b4bd;margin:16px 0 0;text-align:left}' +
    '#endcard .r{border:1px solid #37373f;padding:9px 12px 10px;margin-top:10px}#endcard .r .t{font-size:16px;color:#85858d}#endcard .r .n{color:#85858d}#endcard .r.on{border-color:#85858d}#endcard .r.on .t{color:#fbfbfc}#endcard .r.on .n{color:#e0776c}#endcard .r.on .n.g{color:#ecc868}#endcard .r:nth-of-type(4){margin-top:18px}' +
    '#endcard .b{margin-top:22px}#endcard .b button{display:block;width:100%;background:#16161a;color:#fbfbfc;border:1px solid #4d4d56;padding:13px;margin-top:9px;font:inherit;font-size:15px;cursor:pointer;touch-action:manipulation}#endcard .b button.main{border-color:#c9c9d0}#endcard .b button.sub{background:none;color:#b4b4bd;font-size:13px;padding:11px}';
  function fmt(t) { t = T(t); return o.fmt ? o.fmt(t) : esc(t).replace(/\n/g, '<br>'); }
  function row(x) {
    var d = document.createElement('div'), k = x[0]; d.className = 'e ' + k;
    if (k === 'l') { var c = o.color && o.color(x[1]), nm = o.name ? o.name(x[1]) : T(x[1]); d.innerHTML = '<span class="who">' + (c ? '<i style="background:' + c + '"></i>' : '') + esc(nm) + '</span>' + fmt(x[2]); }
    else if (k === 'f') {
      d.className = 'fk'; var s = H.seen(x[1]);
      d.innerHTML = '<span class="t">' + esc(T('分かれ道')) + '</span>' + (x[2] ? '<p>' + fmt(x[2]) + '</p>' : '') + x[4].map(function (w, i) { return '<div class="w' + (i === x[3] ? ' on' : '') + '"><small>' + esc(T(i === x[3] ? '選んだ道' : s.indexOf(i) >= 0 ? '前に見た道' : 'まだ見ていない道')) + '</small>' + fmt(w) + '</div>'; }).join('');
    }
    else if (k === 'z') { var en = endOf(x[1]) || { name: '結末', title: '' }; d.className = 'z'; d.innerHTML = endHead(en) + (x[2] && x[2] !== ' ' ? '<p>' + fmt(x[2]) + '</p>' : ''); }
    else if (k === 'c') d.innerHTML = '<small>' + esc(T('選んだ')) + '</small>' + fmt(x[1]);
    else d.innerHTML = fmt(x[1]);
    return d;
  }
  H.isOpen = function () { return !!box; };
  H.close = function () { if (!box) return; box.remove(); box = null; if (H.onclose) { var f = H.onclose; H.onclose = null; f(); } };
  // shows the text so far; the newest line is at the bottom. e: the story to show, when none is being played
  H.open = function (e) {
    if (box) return false; var L = E; if (e && e !== ep) { var q = read(hk(e)); L = q ? q.e : []; }
    box = document.createElement('div'); box.id = 'hist';
    box.innerHTML = '<div class="in"><div class="top"><span>' + esc(T('これまでの文章')) + '</span></div><div class="list"></div><div class="foot"><button>' + esc(T('とじて、つづきへ')) + '</button></div></div>';
    var list = box.querySelector('.list'), top = box.querySelector('.top'), from = Math.max(0, L.length - 200), fs = [];
    function part(a, b) { var f = document.createDocumentFragment(); for (var i = a; i < b; i++) { var r = row(L[i]); r._i = i; f.appendChild(r); } return f; }
    if (!L.length) list.appendChild(row(['x', 'まだ何もありません。'])); else list.appendChild(part(from, L.length));
    function more(n) { if (!from) return; var a = Math.max(0, from - (n || 200)), h = list.scrollHeight; list.insertBefore(part(a, from), list.firstChild); from = a; list.scrollTop += list.scrollHeight - h; }
    list.addEventListener('scroll', function () { if (list.scrollTop < 400) more(); });
    L.forEach(function (x, i) { if (x[0] === 'f') fs.push(i); });
    if (fs.length) {
      var b = document.createElement('button'), at = fs.length; b.textContent = T('分かれ道へ'); b.id = 'hist-fork';
      b.onclick = function () { at = at > 0 ? at - 1 : fs.length - 1; if (from > fs[at]) more(from - fs[at] + 12); [].some.call(list.children, function (r) { if (r._i !== fs[at]) return false; list.scrollTop = Math.max(0, r.offsetTop - list.offsetTop - 60); return true; }); };
      top.appendChild(b);
    }
    box.querySelector('.foot button').onclick = H.close; document.body.appendChild(box); list.scrollTop = list.scrollHeight; setTimeout(function () { list.scrollTop = list.scrollHeight; }, 30);
    return true;
  };
  // while it is open, keys belong to it and nothing goes on behind it
  document.addEventListener('keydown', function (e) {
    if (card && !box) { e.stopImmediatePropagation(); return; }
    if (!box) return; e.stopImmediatePropagation(); var l = box.querySelector('.list'), k = e.key;
    if (k === 'Escape' || k === 'Enter' || k === 'l') { e.preventDefault(); H.close(); } else if (k === 'ArrowUp' || k === 'PageUp') { e.preventDefault(); l.scrollTop -= k === 'PageUp' ? 400 : 60; } else if (k === 'ArrowDown' || k === 'PageDown') { e.preventDefault(); l.scrollTop += k === 'PageDown' ? 400 : 60; } else if (k === ' ') e.preventDefault();
  }, true);
  var btn = null;
  H.label = function () { if (btn) btn.textContent = T('読み返す'); };
  H.show = function (v) { if (btn) btn.className = v ? '' : 'off'; };
  H.setup = function (q) {
    for (var k in q) o[k] = q[k];
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    btn = document.createElement('button'); btn.id = 'hist-btn'; btn.style.right = o.right + 'px'; if (o.top != null) btn.style.top = 'calc(env(safe-area-inset-top) + ' + o.top + 'px)'; if (o.h) btn.style.height = o.h + 'px'; H.label(); H.show(false);
    btn.addEventListener('click', function (e) { e.stopPropagation(); btn.blur(); if (o.blocked && o.blocked()) return; if (o.sound) o.sound(); H.open(); });
    document.getElementById('app').appendChild(btn);
  };
  return H;
})();
