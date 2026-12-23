/* Midnight Call — pixel art module.
   Everything is drawn into a 160x120 indexed framebuffer, then blitted.
   Palette: 11 grays + purple (blood only). Works in the browser and in node. */
(function (root) {
  'use strict';
  var W = 160, H = 120;
  var PAL = ['#08080a', '#16161a', '#25252b', '#37373f', '#4d4d56', '#67676f', '#85858d',
    '#a6a6ad', '#c8c8cd', '#e6e6ea', '#fbfbfc', '#8e3bd6', '#5b1f8a', '#c48af5'];
  var P = 11, PD = 12, PL = 13; // purple, dark purple, light purple
  var RGB = PAL.map(function (h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; });
  var buf = new Uint8Array(W * H);
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pset(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; }
  function pget(x, y) { x |= 0; y |= 0; return (x >= 0 && y >= 0 && x < W && y < H) ? buf[y * W + x] : 0; }
  // a continuous gray value 0..10 rendered with ordered dithering
  function gray(x, y, v) {
    if (v <= 0) { pset(x, y, 0); return; }
    if (v >= 10) { pset(x, y, 10); return; }
    var f = Math.floor(v), r = v - f;
    pset(x, y, r > bay(x, y) ? f + 1 : f);
  }
  function rect(x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) pset(x + i, y + j, c); }
  function shadeRect(x, y, w, h, fn) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) gray(x + i, y + j, fn(x + i, y + j)); }
  function hline(x0, x1, y, c) { for (var x = x0; x <= x1; x++) pset(x, y, c); }
  function vline(x, y0, y1, c) { for (var y = y0; y <= y1; y++) pset(x, y, c); }
  function line(x0, y0, x1, y1, c) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    var dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (;;) { pset(x0, y0, c); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  function frame(x, y, w, h, c) { hline(x, x + w - 1, y, c); hline(x, x + w - 1, y + h - 1, c); vline(x, y, y + h - 1, c); vline(x + w - 1, y, y + h - 1, c); }
  function disc(cx, cy, r, c) { for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) pset(cx + x, cy + y, c); }
  function ring(cx, cy, r, c) { for (var a = 0; a < 6.283; a += 0.5 / Math.max(r, 1)) pset(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), c); }
  function ellipse(cx, cy, rx, ry, c) { for (var y = -ry; y <= ry; y++) for (var x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1.05) pset(cx + x, cy + y, c); }
  function poly(pts, c) {
    var minY = 1e9, maxY = -1e9, i;
    for (i = 0; i < pts.length; i++) { minY = Math.min(minY, pts[i][1]); maxY = Math.max(maxY, pts[i][1]); }
    for (var y = Math.ceil(minY); y <= maxY; y++) {
      var xs = [];
      for (i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort(function (p, q) { return p - q; });
      for (var k = 0; k + 1 < xs.length; k += 2) hline(Math.round(xs[k]), Math.round(xs[k + 1]) - 1, y, c);
    }
  }
  // brighten or darken existing pixels (grays only) inside a function mask
  function light(x, y, w, h, fn) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var px = x + i, py = y + j; if (px < 0 || py < 0 || px >= W || py >= H) continue;
      var c = buf[py * W + px]; if (c > 10) continue;
      var d = fn(px, py); if (!d) continue;
      gray(px, py, c + d + 0.3);
    }
  }
  function sprite(rows, x, y, opts) {
    opts = opts || {};
    var map = '0123456789apqr', dim = opts.dim || 0, flip = opts.flip;
    for (var j = 0; j < rows.length; j++) {
      var r = rows[j];
      for (var i = 0; i < r.length; i++) {
        var ch = r.charAt(flip ? r.length - 1 - i : i);
        if (ch === '.') continue;
        var c = map.indexOf(ch); if (c < 0) continue;
        if (dim && c <= 10) c = Math.max(0, c - dim);
        if (opts.sil !== undefined && c <= 10) c = opts.sil;
        pset(x + i, y + j, c);
      }
    }
  }

  // ---- 5x7 pixel font (Latin caps, digits) -------------------------------
  var FONT = {
    'A': '01110100011000111111100011000110001', 'B': '11110100011000111110100011000111110',
    'C': '01110100011000010000100001000101110', 'D': '11110100011000110001100011000111110',
    'E': '11111100001000011110100001000011111', 'F': '11111100001000011110100001000010000',
    'G': '01110100011000010111100011000101111', 'H': '10001100011000111111100011000110001',
    'I': '01110001000010000100001000010001110', 'J': '00111000100001000010000101001001100',
    'K': '10001100101010011000101001001010001', 'L': '10000100001000010000100001000011111',
    'M': '10001110111010110101100011000110001', 'N': '10001110011010110011100011000110001',
    'O': '01110100011000110001100011000101110', 'P': '11110100011000111110100001000010000',
    'Q': '01110100011000110001101011001001101', 'R': '11110100011000111110101001001010001',
    'S': '01111100001000001110000010000111110', 'T': '11111001000010000100001000010000100',
    'U': '10001100011000110001100011000101110', 'V': '10001100011000110001100010101000100',
    'W': '10001100011000110101101011010101010', 'X': '10001100010101000100010101000110001',
    'Y': '10001100010101000100001000010000100', 'Z': '11111000010001000100010001000011111',
    '0': '01110100011001110101110011000101110', '1': '00100011000010000100001000010001110',
    '2': '01110100010000100010001000100011111', '3': '11111000100010000010000011000101110',
    '4': '00010001100101010010111110001000010', '5': '11111100001111000001000011000101110',
    '6': '00110010001000011110100011000101110', '7': '11111000010001000100010000100001000',
    '8': '01110100011000101110100011000101110', '9': '01110100011000101111000010001001100',
    ':': '00000011000110000000011000110000000', '.': '00000000000000000000000000110001100',
    '-': '00000000000000011111000000000000000', ' ': '00000000000000000000000000000000000',
    '!': '00100001000010000100001000000000100', '?': '01110100010000100010001000000000100',
    '/': '00001000010001000100010001000010000'
  };
  function text(s, x, y, c, scale) {
    scale = scale || 1; s = String(s).toUpperCase();
    for (var n = 0; n < s.length; n++) {
      var g = FONT[s.charAt(n)] || FONT[' '];
      for (var j = 0; j < 7; j++) for (var i = 0; i < 5; i++) if (g.charAt(j * 5 + i) === '1') rect(x + n * 6 * scale + i * scale, y + j * scale, scale, scale, c);
    }
  }
  function textW(s, scale) { return String(s).length * 6 * (scale || 1) - (scale || 1); }

  // ---- deterministic noise --------------------------------------------------
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

  // =========================================================================
  // SCENES. Each takes (t ms, s state) and paints the whole framebuffer.
  // =========================================================================
  var S = {};

  // dark water between the far sea and the quay (without it the last picture showed through there)
  function quayWater(y0, y1, t, cam) {
    shadeRect(0, y0, W, y1 - y0, function (x, y) { return 1.0 - (y - y0) / (y1 - y0) * 0.45; });
    for (var k = 0; k < 9; k++) { var wy = y0 + 1 + Math.floor(hash(k, 91) * (y1 - y0 - 2)), wx = Math.floor((hash(k, 92) * 340 + t * 0.005 - cam * 0.85) % 340); if (wx < 0) wx += 340; if (wx < W) hline(wx, wx + 3 + k % 5, wy, 2); }
  }
  function skyAndSea(t, horizon, opt) {
    opt = opt || {};
    shadeRect(0, 0, W, horizon, function (x, y) { return 0.6 + (y / horizon) * 2.2; });
    for (var i = 0; i < 70; i++) {
      var sx = Math.floor(hash(i, 1) * W), sy = Math.floor(hash(i, 2) * (horizon - 10));
      var tw = Math.sin(t / 600 + i * 1.7);
      if (tw > -0.3) pset(sx, sy, tw > 0.75 && i % 5 === 0 ? 9 : (i % 3 ? 5 : 6));
    }
    if (opt.moon) {
      var mx = opt.moon[0], my = opt.moon[1];
      light(mx - 22, my - 22, 45, 45, function (x, y) { var d = Math.hypot(x - mx, y - my); return d < 22 ? (22 - d) / 22 * 1.6 : 0; });
      disc(mx, my, 7, 9); disc(mx + 3, my - 2, 6, 2); // crescent
      pset(mx - 4, my + 2, 8); pset(mx - 5, my - 1, 8);
    }
    shadeRect(0, horizon, W, H - horizon, function (x, y) { return 1.4 - (y - horizon) / (H - horizon) * 0.9; });
    for (var k = 0; k < 40; k++) {
      var wy = horizon + 2 + Math.floor(hash(k, 9) * (H - horizon - 4));
      var spd = 0.004 + hash(k, 3) * 0.006, len = 3 + Math.floor(hash(k, 4) * 8 * (wy - horizon) / 30);
      var wx = Math.floor((hash(k, 5) * W + t * spd) % (W + 20)) - 10;
      hline(wx, wx + len, wy, (wy - horizon) < 12 ? 3 : 2);
    }
    if (opt.moon) {
      for (var r = horizon + 1; r < H; r += 2) {
        var wid = 1 + Math.floor((r - horizon) / 6), off = Math.round(Math.sin(t / 400 + r) * 2);
        if (hash(r, Math.floor(t / 300)) > 0.35) hline(opt.moon[0] - wid + off, opt.moon[0] + wid + off, r, 6);
      }
    }
  }
  function fog(t, y0, y1, amp) {
    light(0, y0, W, y1 - y0, function (x, y) {
      var m = Math.sin((x + t * 0.01) / 23) + Math.sin((x - t * 0.006) / 11 + y / 5);
      var edge = Math.min(y - y0, y1 - y) / ((y1 - y0) / 2);
      return Math.max(0, (m * 0.5 + 0.6) * edge * amp);
    });
  }

  function lighthouse(x, base, top, t, lit) {
    // tower: tapered, lit from the moon side (left)
    var h = base - top;
    for (var y = top; y <= base; y++) {
      var k = (y - top) / h, half = Math.round(4 + k * 3);
      for (var i = -half; i <= half; i++) {
        var v = i < -half + 2 ? 8.4 : (i > half - 3 ? 4.2 : 7 - (i + half) / (2 * half) * 2);
        var band = (y - top) % 18 < 6 && y - top > 4;
        gray(x + i, y, band ? v - 4.5 : v);
      }
    }
    // gallery + lantern
    rect(x - 7, top - 1, 15, 2, 2); hline(x - 8, x + 8, top - 2, 4);
    for (var g = -7; g <= 7; g += 2) pset(x + g, top - 3, 3);
    rect(x - 4, top - 9, 9, 7, 1);
    for (var q = -3; q <= 3; q++) for (var p = top - 8; p < top - 3; p++) pset(x + q, p, lit ? (q === 0 ? 10 : 9) : 2);
    vline(x - 2, top - 8, top - 4, 1); vline(x + 2, top - 8, top - 4, 1);
    poly([[x - 5, top - 9], [x + 5, top - 9], [x, top - 14]], 1); pset(x, top - 15, 3);
    // door & window
    rect(x - 1, base - 6, 3, 6, 1); rect(x, top + 12, 2, 3, lit ? 6 : 1);
  }
  function beam(cx, cy, t, len, strength) {
    var ang = t * 0.0007;
    var face = Math.cos(ang); // >0 sweeping toward the viewer
    var dirx = Math.sin(ang) * -1;
    light(0, 0, W, H, function (x, y) {
      var dx = x - cx, dy = y - cy; var d = Math.hypot(dx, dy); if (d < 2 || d > len) return 0;
      var a = Math.atan2(dy, dx);
      var target = dirx > 0 ? 0 : Math.PI; var spread = 0.10 + (1 - Math.abs(dirx)) * 0.9;
      var diff = Math.abs(Math.atan2(Math.sin(a - target), Math.cos(a - target)));
      if (diff > spread) return 0;
      var v = (1 - diff / spread) * (1 - d / len) * 3.2 * Math.abs(dirx) * strength;
      if (face > 0.85) v += (1 - d / len) * 4 * (face - 0.85) * 6 * strength;
      return v;
    });
    if (face > 0.9) disc(cx, cy, 2 + Math.round((face - 0.9) * 30), 10);
  }

  S.title = function (t, s) {
    skyAndSea(t, 78, { moon: [58, 18] });
    // far cape
    poly([[0, 78], [0, 72], [18, 70], [40, 74], [55, 78]], 1);
    // cliff
    poly([[96, 120], [104, 84], [114, 76], [126, 72], [146, 71], [160, 74], [160, 120]], 0);
    for (var i = 0; i < 40; i++) { var cx = 104 + Math.floor(hash(i, 7) * 56), cy = 78 + Math.floor(hash(i, 8) * 42); pset(cx, cy, 1); pset(cx + 1, cy, 2); }
    lighthouse(132, 72, 34, t, true);
    beam(132, 30, t, 190, 1);
    fog(t, 64, 90, 1.4);
    // town lights on far cape
    for (var k = 0; k < 6; k++) if (Math.sin(t / 900 + k * 2) > -0.6) pset(6 + k * 7, 72 + (k % 2), 8);
    // logo
    rect(6, 84, 100, 34, 0);
    text('MIDNIGHT', 8, 86, 9, 2); text('CALL', 8, 102, 10, 2);
    text('FM 76.9', 62, 108, 5);
  };

  // --- interior helpers ------------------------------------------------------
  function panelWall(x, y, w, h, base) {
    shadeRect(x, y, w, h, function (px, py) {
      var cx = (px - x) % 12, cy = (py - y) % 12;
      var v = base;
      if (cx === 0 || cy === 0) v -= 1.2;
      else if ((Math.floor((px - x) / 12) + Math.floor((py - y) / 12)) % 2) v += ((cx + cy) % 4 === 0 ? 0.5 : 0) - 0.3; else v += (cy % 3 === 0 ? 0.4 : 0);
      return v;
    });
  }
  function clock(cx, cy, r, timeStr, bright) {
    disc(cx, cy, r + 1, 1); disc(cx, cy, r, bright ? 8 : 7);
    for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283; pset(Math.round(cx + Math.cos(a) * (r - 1)), Math.round(cy + Math.sin(a) * (r - 1)), 3); }
    var hm = (timeStr || '24:00').split(':'), hh = (+hm[0]) % 12, mm = +hm[1];
    var am = mm / 60 * 6.283 - 1.5708, ah = (hh + mm / 60) / 12 * 6.283 - 1.5708;
    line(cx, cy, Math.round(cx + Math.cos(am) * (r - 2)), Math.round(cy + Math.sin(am) * (r - 2)), 1);
    line(cx, cy, Math.round(cx + Math.cos(ah) * (r - 4)), Math.round(cy + Math.sin(ah) * (r - 4)), 0);
    pset(cx, cy, 0);
  }
  function person(key, x, y, opts) { if (root.PORTRAITS && root.PORTRAITS[key]) sprite(root.PORTRAITS[key], x, y, opts); }
  function vignette(strength) {
    light(0, 0, W, H, function (x, y) { var dx = (x - 80) / 80, dy = (y - 60) / 60; var d = dx * dx + dy * dy; return d > 0.55 ? -(d - 0.55) * strength : 0; });
  }
  function lamp(cx, cy, rad, amt) {
    light(cx - rad, cy - rad, rad * 2, rad * 2, function (x, y) { var d = Math.hypot(x - cx, y - cy); return d < rad ? (1 - d / rad) * amt : 0; });
  }

  S.booth = function (t, s) {
    panelWall(0, 0, W, 72, 3.2);
    // window into sub-control
    rect(68, 14, 86, 44, 1); frame(67, 13, 88, 46, 4);
    shadeRect(69, 15, 84, 42, function (x, y) { return 1.2 + (y - 15) / 42 * 0.8; });
    if (s.kogaThere !== false) person('koga', 100, 26, { dim: 1 });
    rect(70, 48, 82, 9, 2); for (var i = 0; i < 26; i++) pset(72 + i * 3, 50 + (i % 2) * 2, (Math.sin(t / 200 + i) > 0.3) ? 7 : 4);
    // glass reflection
    for (var g = 0; g < 30; g++) pset(74 + g, 54 - g, 5); for (var g2 = 0; g2 < 20; g2++) pset(84 + g2, 54 - g2, 4);
    // ON AIR lamp
    var on = s.onAir;
    rect(14, 8, 40, 13, 1); rect(15, 9, 38, 11, on ? 9 : 2);
    text('ON AIR', 17, 11, on ? 1 : 3);
    if (on) lamp(34, 14, 26, 1.6);
    // clock
    clock(57, 38, 9, s.time, false);
    // on-lamp indicator (memorial light)
    rect(4, 52, 12, 8, 1); disc(10, 56, 2, s.lampLit ? 10 : 3); if (s.lampLit) lamp(10, 56, 8, 2);
    // desk
    shadeRect(0, 72, W, 48, function (x, y) { return 4.6 - (y - 72) / 48 * 2.4 + (hash(x >> 2, y) > 0.92 ? 0.4 : 0); });
    hline(0, W - 1, 72, 6); hline(0, W - 1, 73, 5);
    // mixer
    rect(58, 80, 90, 26, 2); frame(58, 80, 90, 26, 1); hline(59, 146, 81, 4);
    for (var f = 0; f < 8; f++) {
      var fx = 64 + f * 10; vline(fx, 85, 102, 0);
      var fy = 88 + Math.round((f % 3) * 4 + (f === 1 && on ? 0 : 3)); rect(fx - 2, fy, 5, 3, 8); hline(fx - 2, fx + 2, fy, 9);
      pset(fx + 3, 84, (f < 3 && on) ? 9 : 4);
    }
    // mic arm and broadcast mic (foreground, left)
    line(0, 26, 20, 44, 2); line(0, 27, 20, 45, 3); line(20, 44, 30, 52, 2); line(20, 45, 30, 53, 4);
    rect(26, 50, 14, 6, 2);
    poly([[24, 56], [42, 56], [43, 82], [23, 82]], 1);
    for (var m = 0; m < 18; m++) for (var n = 0; n < 24; n++) { var mx = 24 + m, my = 57 + n; if ((m + n) % 2 === 0) gray(mx, my, 2.5 + (m < 5 ? 2 : 0) - n / 24); }
    hline(24, 41, 64, 4); hline(24, 41, 74, 4); vline(24, 56, 82, 4);
    rect(28, 82, 10, 4, 2); rect(30, 86, 6, 6, 1);
    // cue sheet
    poly([[8, 92], [40, 89], [43, 113], [10, 116]], 8);
    for (var l = 0; l < 7; l++) line(12, 95 + l * 3, 37, 93 + l * 3, l === 1 ? 4 : 6);
    // mug
    rect(150, 86, 8, 10, 7); rect(151, 87, 6, 2, 1); pset(158, 89, 7); pset(158, 90, 7);
    if (Math.sin(t / 500) > 0) { pset(153, 83, 5); pset(154, 81, 5); } else { pset(154, 83, 5); pset(153, 81, 5); }
    // headphones on desk
    ring(30, 100, 0, 1);
    vignette(5);
  };

  S.subcon = function (t, s) {
    panelWall(0, 0, W, 66, 2.6);
    // rack + tape deck
    rect(4, 8, 40, 62, 1); frame(4, 8, 40, 62, 3);
    for (var rr = 0; rr < 2; rr++) {
      var rx = 15 + rr * 18, ry = 22, a = t / 300 * (s.tapeRolling ? 1 : 0);
      disc(rx, ry, 8, 3); disc(rx, ry, 2, 1);
      for (var sp = 0; sp < 3; sp++) { var aa = a + sp * 2.094; line(rx, ry, Math.round(rx + Math.cos(aa) * 7), Math.round(ry + Math.sin(aa) * 7), 1); }
      ring(rx, ry, 8, 5);
    }
    rect(8, 36, 32, 6, 2); for (var b = 0; b < 5; b++) rect(10 + b * 6, 38, 4, 2, b === 1 && s.tapeRolling ? 9 : 5);
    for (var u = 0; u < 3; u++) { rect(8, 46 + u * 7, 32, 5, 2); pset(36, 48 + u * 7, (Math.sin(t / 250 + u) > 0) ? 9 : 4); }
    // window to booth
    rect(110, 12, 46, 36, 1); frame(109, 11, 48, 38, 4); shadeRect(111, 13, 44, 34, function (x, y) { return 2 + (y - 13) / 34; });
    if (s.rukaInBooth) person('ruka', 118, 16, { dim: 2 });
    for (var g = 0; g < 20; g++) pset(116 + g, 42 - g, 5);
    // Koga
    if (s.kogaThere !== false) person('koga', 66, 30);
    // console
    shadeRect(0, 62, W, 58, function (x, y) { return 3.5 - (y - 62) / 58 * 2; });
    poly([[0, 70], [160, 64], [160, 92], [0, 98]], 2);
    for (var k = 0; k < 18; k++) for (var q = 0; q < 3; q++) { var kx = 6 + k * 8, ky = 72 - Math.round(k * 0.4) + q * 7; disc(kx, ky, 1, 6); pset(kx, ky - 1, 9); }
    // VU meters
    for (var v = 0; v < 2; v++) {
      var vx = 10 + v * 22; rect(vx, 100, 18, 10, 8); frame(vx, 100, 18, 10, 1);
      var ang = -2.4 + (0.6 + 0.5 * Math.abs(Math.sin(t / 180 + v))) * (s.onAir !== false ? 0.9 : 0.1);
      line(vx + 9, 109, Math.round(vx + 9 + Math.cos(ang) * 8), Math.round(109 + Math.sin(ang) * 8), 1);
    }
    // log printer paper
    rect(118, 70, 30, 34, 8); for (var lp = 0; lp < 8; lp++) hline(121, 121 + 8 + Math.floor(hash(lp, 3) * 16), 73 + lp * 4, 5);
    rect(116, 102, 34, 6, 2);
    vignette(5);
  };

  S.phone = function (t, s) {
    // corridor wall and the front door on the left
    shadeRect(0, 0, W, 76, function (x, y) { return 3 + (hash(x >> 3, y >> 3) > 0.5 ? 0.25 : 0) - y / 200; });
    hline(0, W - 1, 70, 2); rect(0, 71, W, 5, 3);
    // front door
    rect(6, 10, 34, 62, 1); rect(8, 12, 30, 60, 3); frame(10, 16, 12, 22, 2); frame(24, 16, 12, 22, 2); frame(10, 42, 26, 24, 2);
    disc(34, 44, 1, 8);
    // bell above door
    var sw = s.bellRing ? Math.round(Math.sin(t / 60) * 2) : 0;
    line(23, 4, 23 + sw, 8, 5); poly([[20 + sw, 12], [26 + sw, 12], [24 + sw, 8], [22 + sw, 8]], 7); pset(23 + sw, 13, 6);
    // postcard rack
    rect(120, 14, 30, 34, 2); frame(120, 14, 30, 34, 4);
    for (var pc = 0; pc < 6; pc++) rect(123 + (pc % 3) * 9, 18 + Math.floor(pc / 3) * 14, 7, 10, pc === 4 ? 9 : 8);
    // radio speaker
    rect(84, 24, 22, 16, 2); for (var sp = 0; sp < 18; sp++) for (var sq = 0; sq < 12; sq++) if ((sp + sq) % 2 === 0) pset(86 + sp, 26 + sq, 4);
    // Haru
    if (s.haruThere !== false) person('haru', 58, 44);
    // desk
    shadeRect(0, 76, W, 44, function (x, y) { return 5 - (y - 76) / 44 * 2.6; });
    hline(0, W - 1, 76, 7);
    // phone with line lamps
    rect(92, 84, 40, 20, 1); rect(94, 86, 36, 16, 3); rect(96, 80, 32, 6, 2); rect(97, 78, 30, 3, 4);
    for (var ln = 0; ln < 4; ln++) { var lit = s.lineLit === ln || (s.lineBlink === ln && Math.sin(t / 120) > 0); rect(98 + ln * 8, 96, 6, 3, lit ? 10 : 5); }
    for (var kp = 0; kp < 9; kp++) rect(100 + (kp % 3) * 5, 88 + Math.floor(kp / 3) * 2, 3, 1, 7);
    // memo pad
    poly([[16, 86], [52, 84], [54, 110], [18, 112]], 9);
    for (var m = 0; m < 6; m++) line(20, 89 + m * 4, 47, 87 + m * 4, m < 4 ? 5 : 8);
    vignette(5);
  };

  S.guest = function (t, s) {
    shadeRect(0, 0, W, 80, function (x, y) { return 2.8 + ((x >> 3) % 2 ? 0.15 : 0); });
    // window with fog and sea
    rect(92, 8, 52, 40, 1);
    for (var y = 10; y < 46; y++) for (var x = 94; x < 142; x++) {
      var v = y < 30 ? 1.2 + (y - 10) / 40 : 1.3 - (y - 30) / 40;
      v += Math.max(0, Math.sin((x + t * 0.008) / 9) * Math.sin(y / 4 + t / 3000)) * 1.6;
      gray(x, y, v);
    }
    vline(118, 10, 45, 1); hline(94, 141, 28, 1); frame(91, 7, 54, 42, 4);
    // framed photo of the lighthouse
    rect(16, 12, 22, 28, 4); rect(18, 14, 18, 24, 2); vline(27, 18, 36, 7); vline(28, 18, 36, 6); rect(25, 16, 5, 2, 8);
    // floor lamp
    vline(78, 18, 82, 2); poly([[72, 18], [84, 18], [81, 10], [75, 10]], 7); lamp(78, 22, 44, 1.3);
    // sofa
    rect(6, 56, 76, 22, 1); rect(8, 50, 72, 14, 2); rect(4, 54, 8, 26, 1); rect(76, 54, 8, 26, 1);
    for (var c = 0; c < 3; c++) frame(10 + c * 23, 52, 22, 11, 1);
    if (s.face) person(s.face, 30, 38); else if (s.kuonThere !== false) person('kuon', 30, 38);
    // floor + table
    shadeRect(0, 80, W, 40, function (x, y) { return 2.2 + ((x + y * 2) % 16 === 0 ? 0.8 : 0); });
    rect(30, 86, 74, 6, 5); hline(30, 103, 86, 7); rect(34, 92, 4, 16, 3); rect(96, 92, 4, 16, 3);
    // manuscript, cue sheet copy, teacup, book
    poly([[40, 80], [58, 79], [59, 86], [41, 86]], 9); for (var r = 0; r < 3; r++) hline(43, 55, 81 + r * 2, 6);
    poly([[62, 81], [76, 80], [77, 86], [63, 86]], 8); hline(65, 73, 82, 4); hline(65, 70, 84, 6);
    rect(84, 81, 7, 5, 8); hline(84, 90, 81, 9); pset(91, 83, 8);
    if (Math.sin(t / 700) > 0) pset(87, 78, 6); else pset(88, 77, 6);
    rect(94, 82, 9, 4, 1); hline(94, 102, 82, 3);
    if (s.flowers) { poly([[52, 86], [60, 74], [66, 84], [56, 88]], 5); [[58, 72], [63, 69], [68, 73], [61, 76], [66, 78]].forEach(function (f) { disc(f[0], f[1], 2, 9); pset(f[0], f[1], 6); }); rect(74, 82, 6, 4, 8); }
    if (s.boots) { rect(108, 98, 6, 13, 1); rect(108, 109, 10, 4, 1); rect(118, 99, 6, 13, 1); rect(118, 110, 10, 4, 1); hline(108, 113, 98, 5); hline(118, 123, 99, 5); hline(108, 117, 112, 6); hline(118, 127, 113, 6); }
    // wastebasket
    poly([[128, 92], [146, 92], [143, 114], [131, 114]], 3); hline(128, 146, 92, 6);
    for (var w = 0; w < 4; w++) vline(132 + w * 3, 94, 112, 2);
    if (s.vcSeen !== true) { pset(134, 90, 5); pset(135, 89, 6); pset(136, 90, 4); }
    vignette(4);
  };

  S.stairs = function (t, s) {
    // looking up the iron spiral staircase
    shadeRect(0, 0, W, H, function (x, y) { var d = Math.hypot(x - 80, y - 10); return 3.2 - d / 70 + (y / 120) * 0.6; });
    // the round shaft walls (brick rings)
    for (var y = 0; y < H; y += 6) for (var x = 0; x < W; x++) if (hash(x >> 3, y) > 0.2 && (x + (y / 6 % 2) * 4) % 8 === 0) pset(x, y, 2);
    // spiral: steps from bottom (big) to top (small)
    var N = 22;
    for (var i = N - 1; i >= 0; i--) {
      var k = i / N, a = i * 0.62 + 0.4, R = 64 * (1 - k * 0.78), yc = 118 - k * 116, r0 = R * 0.15;
      var a2 = a + 0.62;
      var p1 = [80 + Math.cos(a) * r0, yc + Math.sin(a) * r0 * 0.35], p2 = [80 + Math.cos(a) * R, yc + Math.sin(a) * R * 0.35];
      var p3 = [80 + Math.cos(a2) * R, yc + Math.sin(a2) * R * 0.35 - 3 * (1 - k)], p4 = [80 + Math.cos(a2) * r0, yc + Math.sin(a2) * r0 * 0.35 - 3 * (1 - k)];
      var facing = Math.sin(a + 0.3);
      poly([p1, p2, p3, p4], facing > 0 ? 5 : 3);
      line(p2[0], p2[1], p3[0], p3[1], 1);
      for (var d = 0; d < 4; d++) { var dx = p2[0] + (p3[0] - p2[0]) * d / 4; vline(Math.round(dx), Math.round(p2[1] - 10 * (1 - k * 0.7)), Math.round(p2[1]), 1); }
      // handrail (fresh black paint, glossy)
      var hr = [p2[0], p2[1] - 10 * (1 - k * 0.7)], hr2 = [p3[0], p3[1] - 10 * (1 - k * 0.7)];
      line(hr[0], hr[1], hr2[0], hr2[1], 0); line(hr[0], hr[1] - 1, hr2[0], hr2[1] - 1, 0);
      if (i % 3 === 0) pset(Math.round((hr[0] + hr2[0]) / 2), Math.round((hr[1] + hr2[1]) / 2) - 1, 6);
    }
    // central column
    for (var cy = 0; cy < H; cy++) { var cw = Math.max(1, Math.round(6 * (cy / H) + 1)); hline(80 - cw, 80 + cw, cy, cy % 7 === 0 ? 3 : 1); pset(80 - cw, cy, 3); }
    // light from the top
    lamp(80, 0, 40, 2);
    // 'wet paint' sign hanging on the rail
    rect(108, 82, 26, 16, 8); frame(108, 82, 26, 16, 2); line(112, 78, 110, 82, 2); line(130, 78, 132, 82, 2);
    for (var z = 0; z < 3; z++) hline(111, 130 - z * 4, 86 + z * 4, 1);
    // door to the restroom on the left, back door chain on the right (foreground)
    rect(0, 60, 14, 60, 1); rect(2, 62, 10, 58, 3); text('WC', 2, 66, 7);
    rect(148, 56, 12, 64, 1); rect(150, 58, 10, 62, 3);
    for (var ch = 0; ch < 6; ch++) ring(152 + (ch % 2), 74 + ch * 3, 1, 6);
    if (s.footsteps) { var fy = Math.round((t / 60) % 30); pset(70, 60 - fy, 9); }
    vignette(6);
  };

  function windowsRing(t, beamOn) {
    // panoramic windows of the lamp room
    for (var y = 0; y < 62; y++) for (var x = 0; x < W; x++) {
      var v = 0.8 + y / 62 * 1.6 + Math.max(0, Math.sin((x + t * 0.01) / 14) * Math.sin(y / 6 + t / 4000)) * 1.4;
      gray(x, y, v);
    }
    for (var m = 0; m < W; m += 26) { rect(m, 0, 3, 62, 1); vline(m + 1, 0, 61, 3); }
    hline(0, W - 1, 30, 1);
    rect(0, 60, W, 4, 1);
  }
  function lens(cx, cy, lit, t) {
    // beehive fresnel lens on a pedestal
    rect(cx - 6, cy + 18, 13, 26, 1); rect(cx - 5, cy + 18, 11, 26, 3); vline(cx - 3, cy + 18, cy + 43, 5);
    for (var b = -18; b <= 18; b++) {
      var half = Math.round(Math.sqrt(Math.max(0, 1 - (b * b) / 340)) * 14);
      for (var i = -half; i <= half; i++) {
        var band = (b + 18) % 5;
        var v = band === 0 ? 3 : (lit ? 7.8 - Math.abs(i) / 14 * 2.5 + (band === 2 ? 1.2 : 0) : 3.5 - Math.abs(i) / 14 + (band === 2 ? 0.8 : 0));
        gray(cx + i, cy + b, v);
      }
    }
    vline(cx, cy - 18, cy + 18, lit ? 8 : 2);
    if (lit) { disc(cx, cy, 3, 10); lamp(cx, cy, 70, 2.2); }
  }
  S.lamproom = function (t, s) {
    windowsRing(t);
    // floor
    shadeRect(0, 64, W, 56, function (x, y) { return 2.2 + ((x - 80) * (x - 80) / 6400) * -0.6 + ((x + y) % 10 === 0 ? 0.3 : 0); });
    poly([[0, 64], [160, 64], [160, 66], [0, 66]], 2);
    // desk (left)
    rect(6, 58, 40, 8, 4); hline(6, 45, 58, 6); rect(8, 66, 4, 22, 2); rect(40, 66, 4, 22, 2);
    poly([[12, 55], [28, 54], [29, 58], [13, 58]], 8); // papers
    if (!s.memoTaken) poly([[30, 55], [40, 55], [40, 58], [30, 58]], 9);
    // timer box on the wall, right
    rect(132, 40, 18, 22, 1); rect(133, 41, 16, 20, 4); disc(141, 51, 6, 7); ring(141, 51, 6, 2);
    for (var pn = 0; pn < 12; pn++) { var a = pn / 12 * 6.283; pset(Math.round(141 + Math.cos(a) * 5), Math.round(51 + Math.sin(a) * 5), pn === 5 ? 10 : 5); }
    line(141, 51, 141 + Math.round(Math.cos(t / 9000) * 3), 51 + Math.round(Math.sin(t / 9000) * 3), 1);
    line(140, 62, 120, 76, 1); // cable to lens
    rect(117, 43, 8, 11, 2); rect(118, 44, 6, 9, 6); rect(120, 48, 2, 4, 1);   // the hand switch, down = off
    lens(92, 40, s.lit !== false, t);
    if (s.flower) { rect(60, 52, 6, 11, 7); hline(61, 64, 51, 8); vline(63, 40, 52, 5); disc(63, 39, 3, 9); pset(63, 39, 6); line(63, 47, 67, 43, 5); }
    if (s.haru) person('haru', 78, 60);   // sitting behind her
    // the body
    if (s.body) {
      // blood pool (purple) under the head, uneven edge
      var br = s.blanket ? 0.45 : 1;   // cloth is pressed on the wound now
      for (var by = -9; by <= 9; by++) for (var bx = -18; bx <= 18; bx++) {
        var dd = ((bx * bx) / 324 + (by * by) / 81) / br + (hash(bx + 40, by + 40) - 0.5) * 0.35;
        if (dd < 1) pset(44 + bx, 102 + by, dd > 0.78 ? PD : (dd < 0.25 && hash(bx, by) > 0.6 ? PL : P));
      }
      for (var dr = 0; dr < 7; dr++) pset(62 + dr * 3 + Math.round(hash(dr, 4) * 2), 96 + Math.round(hash(dr, 5) * 6), P);
      // figure lying: long hair, coat, scarf, outstretched arm
      ellipse(48, 101, 6, 4, 1); ellipse(50, 99, 3, 2, 6); // head with hair, pale cheek
      for (var hr = 0; hr < 6; hr++) line(44, 100 + hr, 34 - hr, 96 + hr * 2, 1);
      poly([[52, 96], [96, 90], [104, 98], [100, 108], [56, 108]], 5); poly([[56, 104], [100, 100], [100, 108], [56, 108]], 4); // coat
      poly([[52, 97], [62, 95], [64, 106], [54, 106]], 7); // scarf
      poly([[96, 92], [124, 88], [126, 93], [102, 100]], 3); poly([[120, 86], [128, 86], [128, 93], [122, 93]], 1); // legs, shoes
      line(58, 96, 70, 82, 5); line(59, 96, 71, 82, 5); line(60, 96, 72, 82, 4); // raised arm
      disc(72, 81, 1, 7); // hand
      if (s.blanket) { poly([[56, 95], [98, 89], [128, 87], [128, 97], [102, 110], [56, 110]], 6); for (var bl = 0; bl < 5; bl++) line(60 + bl * 14, 95 - bl, 62 + bl * 14, 109 - bl * 2, 4); line(56, 95, 128, 87, 8); }
      if (!s.cardTaken) rect(73, 78, 5, 4, 9);
      // brass paperweight
      if (!s.weaponTaken) { poly([[22, 108], [26, 108], [25, 98], [23, 98]], 6); rect(22, 96, 5, 2, 7); pset(24, 95, 9); pset(25, 105, P); pset(23, 101, P); }
    }
    vignette(4);
  };

  // --- close-ups -------------------------------------------------------------
  S.cu_cuesheet = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 3 + (hash(x >> 2, y >> 2) > 0.9 ? 0.4 : 0); });
    poly([[24, 6], [138, 4], [142, 116], [20, 118]], 9);
    text('CUE SHEET', 34, 10, 2);
    var rows = ['24:00 OPENING', '24:13 TODAI BLUES', '24:17 POSTCARD', '24:30 LIGHT ON', '25:00 GUEST', '26:00 ENDING'];
    for (var i = 0; i < rows.length; i++) { text(rows[i], 32, 26 + i * 14, i === 1 ? 0 : 4); hline(30, 132, 35 + i * 14, 7); }
    if (s.mark) { ring(80, 32, 0, 0); frame(28, 37, 108, 12, P === s.mark ? P : 1); }
  };
  S.cu_timer = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 2 + (y / H) * 0.8; });
    rect(30, 10, 100, 100, 1); rect(33, 13, 94, 94, 4);
    disc(80, 60, 40, 7); ring(80, 60, 40, 1); disc(80, 60, 30, 8);
    for (var i = 0; i < 48; i++) {
      var a = i / 48 * 6.283 - 1.5708, x = Math.round(80 + Math.cos(a) * 36), y = Math.round(60 + Math.sin(a) * 36);
      var pin = (i === 2); // the 00:30 slot
      pset(x, y, pin ? 10 : 3); if (pin) { disc(x, y, 2, 10); ring(x, y, 2, 1); }
    }
    for (var h = 0; h < 12; h++) { var aa = h / 12 * 6.283 - 1.5708; pset(Math.round(80 + Math.cos(aa) * 26), Math.round(60 + Math.sin(aa) * 26), 2); }
    text('12', 75, 26, 3); text('6', 78, 87, 3);
    line(80, 60, 80 + Math.round(Math.cos(-1.3) * 22), 60 + Math.round(Math.sin(-1.3) * 22), 0);
    disc(80, 60, 3, 2);
    // dust and a fresh fingerprint smear
    for (var d = 0; d < 260; d++) { var dx = 34 + Math.floor(hash(d, 1) * 92), dy = 14 + Math.floor(hash(d, 2) * 92); if (Math.hypot(dx - 98, dy - 30) > 9) pset(dx, dy, 6); }
    for (var f = 0; f < 5; f++) ring(98, 30, 3 + f * 1.3, 5);
  };
  S.cu_cuff = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 1.6 + (x / W) * 0.8; });
    // sleeve of the dark suit and white cuff
    poly([[0, 30], [92, 40], [92, 92], [0, 100]], 1);
    for (var i = 0; i < 40; i++) pset(Math.floor(hash(i, 3) * 90), 34 + Math.floor(hash(i, 4) * 60), 2);
    poly([[88, 36], [112, 38], [112, 94], [88, 96]], 9); vline(100, 40, 92, 7); disc(106, 66, 2, 6);
    // hand
    poly([[112, 44], [148, 50], [156, 66], [146, 84], [112, 88]], 7);
    for (var fgr = 0; fgr < 4; fgr++) line(140, 56 + fgr * 7, 156, 58 + fgr * 8, 6);
    // black glossy smear on the cuff edge
    for (var y = 60; y < 90; y++) for (var x = 92; x < 112; x++) { var d = Math.hypot((x - 102) / 1.6, y - 76); if (d < 9 + hash(x, y) * 3) pset(x, y, d < 4 ? 0 : 1); }
    pset(99, 72, 6); pset(100, 71, 7);
  };
  S.cu_postcard = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 2.4; });
    poly([[18, 14], [146, 10], [150, 108], [14, 112]], 8);
    shadeRect(22, 18, 122, 88, function (x, y) { return 8.6 + (hash(x, y) > 0.95 ? -0.8 : 0); });
    // handwriting lines (vertical, Japanese style)
    for (var c = 0; c < 9; c++) for (var r = 0; r < 70; r += 2) if (hash(c, r) > 0.25) pset(132 - c * 12 + (r % 3 === 0 ? 1 : 0), 22 + r, 3);
    text('1995', 26, 92, 4);
    // stamp
    rect(26, 22, 16, 20, 9); frame(26, 22, 16, 20, 5); disc(34, 32, 4, 6);
    if (s.blood) { for (var b = 0; b < 26; b++) pset(120 + Math.floor(hash(b, 6) * 22), 88 + Math.floor(hash(b, 7) * 16), b % 3 ? P : PD); }
  };
  S.cu_voicechanger = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 2 + (hash(x >> 3, y >> 3) > 0.6 ? 0.3 : 0); });
    // crumpled papers
    for (var i = 0; i < 5; i++) { var px = 10 + i * 30, py = 80 + (i % 2) * 14; poly([[px, py], [px + 24, py - 4], [px + 28, py + 18], [px + 2, py + 22]], 7); line(px + 4, py + 4, px + 20, py + 14, 5); }
    // the toy: megaphone-shaped plastic with speaker grille
    poly([[40, 40], [96, 28], [96, 78], [40, 66]], 5); poly([[96, 22], [124, 14], [124, 92], [96, 84]], 6);
    for (var g = 0; g < 8; g++) for (var h = 0; h < 18; h++) if ((g + h) % 2 === 0) pset(102 + g * 2, 30 + h * 3, 3);
    rect(30, 44, 12, 18, 4); disc(56, 52, 4, 8); ring(56, 52, 4, 2); text('VOICE', 62, 44, 9);
  };


  // --- walking scene: the harbour road to the lighthouse (world is wider than the screen) ----------
  var RUKA_IDLE = [
    '...1111...', '..111111..', '..1119991.', '..1199091.', '..1199991.', '..1119991.', '...1188...',
    '..999999..', '.55599555.', '.55545555.', '.5554555..', '.5554555..', '.55545555.', '.99545555.',
    '..5545555.', '..5555555.', '..4555554.', '..444.444.', '...11.11..', '...11.11..', '...11.11..',
    '...11.11..', '...00.00..', '..000.000.'];
  var RUKA_STEP = RUKA_IDLE.slice(0, 12).concat([
    '.55545555.', '.55545559.', '..5545555.', '..5555555.', '..4555554.', '..444.444.', '...1..11..',
    '..11...11.', '..1.....1.', '.11.....11', '.00.....00', '..........']);
  function drawRuka(s, cam, t, foot) {
    var rx = Math.round((s.rx || 0) - cam), step = s.moving && Math.floor(t / 140) % 2, fr = step ? RUKA_STEP : RUKA_IDLE;
    for (var sh = -5; sh <= 5; sh++) pset(rx + sh, foot, 1);
    var ry = foot - 23 - (step ? 1 : 0);
    [[-1, 0], [1, 0], [0, -1]].forEach(function (o) { sprite(fr, rx - 5 + o[0], ry + o[1], { flip: s.dir < 0, sil: 0 }); });
    sprite(fr, rx - 5, ry, { flip: s.dir < 0 });
  }
  S.walk = function (t, s) {
    var cam = Math.round(s.camX || 0), WW = s.worldW || 480;
    // sky + stars + moon (slow parallax)
    shadeRect(0, 0, W, 70, function (x, y) { return 0.7 + y / 70 * 2.0; });
    for (var i = 0; i < 50; i++) { var sx = Math.floor((hash(i, 11) * 300 - cam * 0.1) % 300); if (sx < 0) sx += 300; if (sx < W && Math.sin(t / 700 + i) > -0.2) pset(sx, Math.floor(hash(i, 12) * 50), i % 4 ? 5 : 7); }
    var mx = 120 - Math.round(cam * 0.08); disc(mx, 16, 6, 9); disc(mx + 3, 14, 5, 2);
    // far cape hills (parallax 0.3)
    for (var x = 0; x < W; x++) { var wx = x + cam * 0.3; var h = 62 + Math.round(Math.sin(wx / 37) * 4 + Math.sin(wx / 13) * 2); vline(x, h, 70, 1); }
    // town lights on the cape
    for (var k = 0; k < 9; k++) { var lx = Math.floor((k * 41 - cam * 0.3) % 380); if (lx >= 0 && lx < W && Math.sin(t / 900 + k) > -0.5) pset(lx, 64 + (k % 3), 8); }
    // sea band
    shadeRect(0, 70, W, 18, function (x, y) { return 1.6 - (y - 70) / 18 * 0.6; });
    for (var q = 0; q < 24; q++) { var wy = 72 + Math.floor(hash(q, 21) * 14), wxx = Math.floor((hash(q, 22) * 400 + t * 0.006 - cam * 0.6) % 400); if (wxx >= 0 && wxx < W) hline(wxx, wxx + 3 + q % 4, wy, 3); }
    quayWater(88, 101, t, cam);
    function X(wx) { return Math.round(wx - cam); }
    // --- mid layer, world coordinates ---
    // bus stop
    var b = X(22); vline(b, 62, 100, 5); disc(b, 60, 5, 7); ring(b, 60, 5, 2); hline(b - 2, b + 2, 60, 2);
    rect(b + 8, 88, 22, 3, 4); vline(b + 10, 91, 100, 3); vline(b + 27, 91, 100, 3);
    // fishermen's warehouse
    var w0 = X(84); rect(w0, 40, 86, 60, 2); poly([[w0 - 4, 40], [w0 + 43, 26], [w0 + 90, 40]], 1);
    for (var c = 0; c < 86; c += 4) vline(w0 + c, 42, 99, 3);
    rect(w0 + 30, 64, 26, 36, 1); rect(w0 + 8, 52, 14, 10, 5); rect(w0 + 64, 52, 14, 10, 1);
    rect(w0 + 32, 46, 22, 8, 7); hline(w0 + 34, w0 + 51, 49, 3); hline(w0 + 34, w0 + 46, 51, 3);
    // crates and Yasu mending a net
    rect(X(126), 90, 14, 10, 4); frame(X(126), 90, 14, 10, 2); rect(X(112), 92, 12, 8, 3);
    var y0 = X(146);
    for (var nx = 0; nx < 16; nx += 3) for (var ny = 0; ny < 6; ny += 3) pset(X(112) + nx, 86 + ny, 6);
    if (s.yasuX === undefined) drawNpc(y0, 'yasu', (s.rx || 0) < 146 ? -1 : 1, t, 0);
    // street lamps
    [60, 190, 300, 390].forEach(function (lp) { var l = X(lp); if (l < -40 || l > W + 40) return; vline(l, 52, 100, 3); hline(l, l + 6, 52, 3); rect(l + 5, 52, 4, 3, 9); lamp(l + 7, 58, 34, 1.7); });
    // black sedan
    var cx = X(232);
    poly([[cx, 98], [cx + 4, 88], [cx + 12, 86], [cx + 18, 80], [cx + 38, 80], [cx + 44, 86], [cx + 52, 88], [cx + 54, 98]], 1);
    poly([[cx + 19, 82], [cx + 28, 82], [cx + 28, 86], [cx + 15, 86]], 3); poly([[cx + 30, 82], [cx + 37, 82], [cx + 42, 86], [cx + 30, 86]], 3);
    hline(cx + 4, cx + 50, 89, 4); disc(cx + 12, 99, 4, 0); disc(cx + 42, 99, 4, 0); disc(cx + 12, 99, 1, 5); disc(cx + 42, 99, 1, 5);
    rect(cx + 20, 83, 3, 2, 8);
    // sea wall with railing
    var sw = X(290); rect(sw, 86, 130, 10, 3); hline(sw, sw + 129, 86, 5);
    for (var r = 0; r < 130; r += 8) vline(sw + r, 78, 86, 4); hline(sw, sw + 129, 78, 4);
    // the lighthouse: big as you get close
    var lh = X(446);
    for (var yy = 4; yy <= 100; yy++) {
      var half = Math.round(12 + (yy - 4) / 96 * 8);
      for (var ii = -half; ii <= half; ii++) {
        var v = ii < -half + 3 ? 7.4 : (ii > half - 5 ? 3.4 : 6.2 - (ii + half) / (2 * half) * 2);
        var band = (yy - 4) % 30 < 9 && yy > 10;
        gray(lh + ii, yy, band ? v - 4 : v);
      }
    }
    rect(lh - 8, 74, 16, 26, 1); rect(lh - 7, 75, 14, 25, 2); disc(lh + 4, 88, 1, 7); // door
    rect(lh - 3, 40, 6, 8, 8); lamp(lh, 44, 16, 1.2); // lit window
    var bx = lh - 1 + (s.bellRing ? Math.round(Math.sin(t / 50)) : 0); rect(bx, 70, 3, 3, 7);
    // road
    shadeRect(0, 100, W, 20, function (x, y) { var wx = x + cam; return 3.2 - (y - 100) / 20 * 1.4 + ((wx + (y % 4) * 3) % 12 === 0 ? 0.6 : 0); });
    hline(0, W - 1, 100, 5);
    // puddle reflections of the lamps
    [60, 190, 300, 390].forEach(function (lp) { var l = X(lp) + 7; for (var pp = 0; pp < 3; pp++) if (Math.sin(t / 300 + pp) > 0) hline(l - 1 + (pp % 2), l + 1, 107 + pp * 3, 4); });
    if (s.yasuX !== undefined) drawNpc(X(s.yasuX), 'yasu', 1, t, 0);
    (s.npcs || []).forEach(function (n, k) { drawNpc(X(n.x), n.look, n.dir || -1, t, k + 1); });
    drawRuka(s, cam, t, 104);
    fog(t, 54, 104, 1.6);
    vignette(3);
  };

  // =========================================================================
  // EPISODE 2 scenes: Kirigaura harbour, New Year's Eve
  // =========================================================================
  function lanternString(x0, x1, y, cam, t) {
    for (var x = x0; x <= x1; x++) { var sx = Math.round(x - cam); var sag = Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 6); pset(sx, y + sag, 2); }
    for (var k = x0 + 6; k < x1; k += 12) { var sx2 = Math.round(k - cam), sag2 = Math.round(Math.sin((k - x0) / (x1 - x0) * Math.PI) * 6); rect(sx2 - 1, y + sag2 + 1, 3, 4, Math.sin(t / 500 + k) > -0.7 ? 9 : 7); lamp(sx2, y + sag2 + 3, 7, 0.8); }
  }
  // --- standing NPC sprites for walking scenes (10x24, facing right; flipped for left) ---
  // letters: K hat  H hair  F skin  E eye  G glasses  C coat  D coat shade  S shirt/scarf  A apron  L legs  B shoes  N hands
  var NPC_BASE = [
    '...HHHH...', '..HHHHHH..', '..HHFFFF..', '..HFFFEF..', '..HFFFFF..', '...FFFF...', '....FF....',
    '..CSSSSC..', '.CCCSSCCD.', '.CCCSCCCD.', '.CCCCCCCD.', '.CCCCCCCD.', '.CCCCCCCD.', '.NCCCCCCN.',
    '.NCCCCCCN.', '..CCCCCCD.', '..CCCCCCD.', '..LLL.LL..', '..LL..LL..', '..LL..LL..', '..LL..LL..',
    '..LL..LL..', '..BB..BB..', '.BBB..BBB.'];
  var NPC_LOOK = {
    yasu: { top: ['..KKKKKK..', '.KKKKKKKK.'], pal: { K: '2', H: '5', F: '7', E: '0', C: '5', D: '4', S: '8', L: '3', B: '9', N: '7', A: '5', G: '3' } },
    isomura: { top: ['...FFFF...', '..HFFFFH..'], pal: { K: '2', H: '6', F: '7', E: '0', C: '5', D: '4', S: '7', L: '3', B: '1', N: '7', A: '5', G: '3' } },
    hiyama: { top: ['...KKKK...', 'KKKKKKKKKK'], eye: '..HFGGGF..', pal: { K: '1', H: '2', F: '8', E: '0', C: '2', D: '1', S: '8', L: '1', B: '0', N: '0', A: '2', G: '4' } },
    nagi: { top: ['...KKKK...', '..KKKKKKK.'], apron: true, pal: { K: '9', H: '1', F: '8', E: '0', C: '4', D: '3', S: '4', L: '2', B: '1', N: '8', A: '9', G: '3' } },
    saginuma: { top: ['..H.HH.H..', '..HHHHHH..'], collar: true, pal: { K: '1', H: '1', F: '8', E: '0', C: '6', D: '5', S: '7', L: '2', B: '0', N: '8', A: '6', G: '3' } }
  };
  NPC_LOOK.fisher = { top: ['...KKKK...', '..KKKKKKK.'], pal: { K: '8', H: '3', F: '7', E: '0', C: '3', D: '2', S: '6', L: '2', B: '9', N: '7', A: '5', G: '3' } };
  NPC_LOOK.narumi = { top: ['...HHHH...', '..HHHHHH..'], collar: true, pal: { K: '1', H: '1', F: '8', E: '0', C: '2', D: '1', S: '9', L: '1', B: '5', N: '8', A: '2', G: '3' } };
  NPC_LOOK.sengoku = { top: ['..KKKKK...', '.KKKKKKKK.'], pal: { K: '1', H: '9', F: '7', E: '0', C: '2', D: '1', S: '9', L: '2', B: '1', N: '3', A: '2', G: '3' } };
  var npcCache = {};
  function npcRows(look) {
    if (npcCache[look]) return npcCache[look];
    var L = NPC_LOOK[look] || NPC_LOOK.yasu, rows = NPC_BASE.slice();
    rows[0] = L.top[0]; rows[1] = L.top[1];
    if (L.eye) rows[3] = L.eye;
    if (L.apron) for (var r = 11; r <= 16; r++) rows[r] = rows[r].substr(0, 3) + 'AAAA' + rows[r].substr(7);
    if (L.collar) { rows[6] = '...SFFS...'; rows[7] = '..SSSSSS..'; }
    var out = rows.map(function (row) { return row.replace(/[A-Z]/g, function (c) { return L.pal[c] || '.'; }); });
    npcCache[look] = out; return out;
  }
  // x = screen x of the feet centre; faces Ruka when s.rx is given; breathes a little.
  function drawNpc(x, look, dir, t, k) {
    if (x < -20 || x > W + 20) return;
    var rows = npcRows(look), bob = Math.floor(((t || 0) / 700 + (k || 0) * 1.7) % 3) === 0 ? 1 : 0;
    for (var sh = -5; sh <= 5; sh++) pset(x + sh, 104, 1);
    var top = 81 + bob, flip = dir < 0;
    [[-1, 0], [1, 0], [0, -1]].forEach(function (o) { sprite(rows, x - 5 + o[0], top + o[1], { flip: flip, sil: 0 }); });
    sprite(rows, x - 5, top, { flip: flip });
    // blink now and then
    if (look !== 'hiyama' && Math.floor(((t || 0) / 160) + (k || 0) * 37) % 29 === 0) pset(x - 5 + (flip ? 3 : 6), top + 3, +NPC_LOOK[look].pal.F);
  }
  S.pier = function (t, s) {
    var cam = Math.round(s.camX || 0);
    function X(wx) { return Math.round(wx - cam); }
    shadeRect(0, 0, W, 66, function (x, y) { return 0.6 + y / 66 * 2.1; });
    for (var i = 0; i < 40; i++) { var sx = Math.floor((hash(i, 31) * 320 - cam * 0.1) % 320); if (sx < 0) sx += 320; if (sx < W && Math.sin(t / 650 + i) > 0) pset(sx, Math.floor(hash(i, 32) * 40), 6); }
    // the lighthouse far away on the cape (parallax), lit
    var lx = 30 - Math.round(cam * 0.15);
    poly([[lx - 30, 66], [lx - 8, 56], [lx + 20, 58], [lx + 50, 66]], 1); vline(lx, 44, 56, 6); vline(lx + 1, 44, 56, 5); pset(lx, 43, 10);
    var ang = t * 0.0007, face = Math.cos(ang); if (face > 0.8) lamp(lx, 43, 14, 2); else line(lx, 43, lx + Math.round(Math.sin(ang) * 30), 43 + Math.round(Math.cos(ang) * 3), 5);
    // water
    shadeRect(0, 66, W, 22, function (x, y) { return 1.4 - (y - 66) / 22 * 0.5; });
    for (var q = 0; q < 26; q++) { var wy = 68 + Math.floor(hash(q, 33) * 18), wx = Math.floor((hash(q, 34) * 500 + t * 0.006 - cam * 0.7) % 500); if (wx >= 0 && wx < W) hline(wx, wx + 2 + q % 4, wy, 3); }
    quayWater(88, 101, t, cam);
    // broadcast van
    var v = X(14);
    rect(v, 72, 50, 26, 7); rect(v + 50, 80, 14, 18, 6); rect(v + 52, 82, 8, 7, 3);
    hline(v, v + 63, 72, 9); text('FM', v + 4, 77, 2); rect(v + 22, 78, 14, 14, 9); lamp(v + 29, 85, 16, 1.4);
    disc(v + 10, 99, 4, 0); disc(v + 54, 99, 4, 0); vline(v + 40, 52, 72, 3); ring(v + 40, 50, 4, 5); pset(v + 40, 46, 9);
    // diner "nagi"
    var dn = X(108);
    rect(dn, 58, 74, 42, 3); poly([[dn - 4, 58], [dn + 37, 48], [dn + 78, 58]], 2);
    rect(dn + 8, 68, 22, 14, 8); lamp(dn + 19, 75, 22, 1.5);
    for (var p = 0; p < 3; p++) { rect(dn + 11 + p * 6, 72, 3, 10, 3); disc(dn + 12 + p * 6, 71, 1, 3); }
    rect(dn + 44, 66, 18, 34, 1); for (var nr = 0; nr < 3; nr++) rect(dn + 44 + nr * 6, 66, 5, 10, 7);
    rect(dn + 64, 64, 5, 8, 9); lamp(dn + 66, 68, 10, 1.4);
    vline(dn + 60, 44, 52, 4); if (Math.sin(t / 400) > 0) { pset(dn + 61, 41, 5); pset(dn + 60, 38, 4); } else { pset(dn + 59, 41, 5); pset(dn + 61, 37, 4); }
    // crowd silhouettes
    [[200, 0], [206, 1], [370, 0], [378, 1]].forEach(function (c) { var cx = X(c[0]); poly([[cx - 3, 100], [cx + 3, 100], [cx + 2, 86], [cx - 2, 86]], 1); disc(cx, 83, 2, 1); if (c[1]) pset(cx + 2, 84, 3); });
    // cold storage warehouse with the cracked foghorn
    var wh = X(220);
    rect(wh, 36, 120, 64, 4); poly([[wh - 4, 36], [wh + 60, 24], [wh + 124, 36]], 3);
    for (var c2 = 0; c2 < 120; c2 += 6) vline(wh + c2, 38, 99, 3);
    rect(wh + 40, 58, 44, 42, 2); for (var sd = 0; sd < 44; sd += 4) vline(wh + 40 + sd, 58, 99, 1);
    rect(wh + 92, 62, 16, 38, 1); rect(wh + 94, 70, 12, 9, s.officeLit === false ? 2 : 7);
    rect(wh + 46, 44, 32, 8, 8); text('REITO', wh + 48, 45, 2);
    // horn on the roof edge
    poly([[wh + 104, 30], [wh + 112, 26], [wh + 112, 36], [wh + 104, 33]], 7); rect(wh + 100, 30, 5, 3, 6); vline(wh + 102, 33, 37, 5);
    if (s.hornBlast && Math.floor(t / 180) % 2) { for (var hb = 0; hb < 3; hb++) ring(wh + 116, 31, 3 + hb * 4, 6); }
    // moored boats and lantern strings
    for (var b = 0; b < 3; b++) {
      var bx = X(370 + b * 40); poly([[bx, 84], [bx + 32, 84], [bx + 28, 92], [bx + 4, 92]], 2); vline(bx + 14, 56, 84, 3); line(bx + 14, 58, bx + 30, 84, 3);
      rect(bx + 4, 78, 10, 6, 3); pset(bx + 14, 55, 9);
    }
    lanternString(360, 490, 52, cam, t);
    // the boat "Kaijin Maru No.3" with gangway
    var kb = X(500);
    poly([[kb - 6, 78], [kb + 60, 78], [kb + 54, 94], [kb, 94]], 3); hline(kb - 6, kb + 60, 78, 6);
    rect(kb + 30, 62, 18, 16, 2); rect(kb + 33, 65, 12, 6, 8); lamp(kb + 39, 68, 16, 1.4);
    vline(kb + 20, 40, 78, 3); rect(kb + 18, 44, 6, 3, 7); text('3', kb + 8, 84, 8);
    line(kb - 10, 100, kb - 2, 84, 5); line(kb - 9, 100, kb - 1, 84, 6);
    // pier deck
    shadeRect(0, 100, W, 20, function (x, y) { var wx = x + cam; return 3.6 - (y - 100) / 20 * 1.6 + (wx % 10 === 0 ? -1 : 0); });
    hline(0, W - 1, 100, 6);
    [70, 196, 350, 470].forEach(function (lp) { var l = X(lp); if (l < -40 || l > W + 40) return; vline(l, 54, 100, 3); rect(l - 1, 52, 4, 3, 9); lamp(l + 1, 56, 30, 1.5); });
    (s.npcs || []).forEach(function (n, k) { var d = s.rx !== undefined ? (s.rx < n.x ? -1 : 1) : (n.dir || -1); drawNpc(X(n.x), n.look, d, t, k); });
    drawRuka(s, cam, t, 104);
    fog(t, 44, 104, 1.3);
    vignette(3);
  };

  S.van = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 2.2 + (y < 60 ? 0.3 : 0); });
    // window to the pier
    rect(98, 8, 56, 32, 1); shadeRect(100, 10, 52, 28, function (x, y) { return 1.5 + Math.max(0, Math.sin((x + t * 0.01) / 7)) * (y < 24 ? 0.8 : 0.3); });
    if (s.snow) { shadeRect(100, 10, 52, 28, function (x, y) { return 1 + (y > 30 ? 4 : 0); }); for (var sn = 0; sn < 24; sn++) pset(100 + Math.floor(hash(sn, 95) * 52), 10 + Math.floor((hash(sn, 96) * 28 + t * 0.012) % 28), 9); }
    else for (var k = 0; k < 6; k++) pset(104 + k * 8, 30 + (k % 2), Math.sin(t / 400 + k) > 0 ? 9 : 6);
    // rack: tape deck + mixer
    rect(6, 10, 46, 50, 1); frame(6, 10, 46, 50, 3);
    for (var r = 0; r < 2; r++) { var rx = 18 + r * 20, ry = 24, a = t / 280; disc(rx, ry, 7, 3); disc(rx, ry, 2, 1); for (var sp = 0; sp < 3; sp++) { var aa = a + sp * 2.09; line(rx, ry, Math.round(rx + Math.cos(aa) * 6), Math.round(ry + Math.sin(aa) * 6), 1); } }
    rect(10, 38, 38, 6, 2); rect(14, 40, 4, 2, s.playing ? 10 : 5); rect(20, 40, 4, 2, 5); rect(26, 40, 4, 2, 5);
    for (var u = 0; u < 2; u++) { rect(10, 48 + u * 6, 38, 4, 2); pset(44, 49 + u * 6, Math.sin(t / 200 + u) > 0 ? 9 : 4); }
    if (s.haruThere !== false) person('haru', 62, 38); else if (s.face) person(s.face, 62, 38);
    shadeRect(0, 70, W, 50, function (x, y) { return 4 - (y - 70) / 50 * 2; }); hline(0, W - 1, 70, 6);
    rect(70, 78, 70, 20, 2); for (var f = 0; f < 7; f++) { vline(76 + f * 9, 82, 96, 0); rect(74 + f * 9, 86 + (f % 3) * 3, 5, 2, 8); }
    poly([[10, 80], [46, 78], [48, 100], [12, 102]], 8); for (var l = 0; l < 5; l++) line(14, 83 + l * 4, 42, 81 + l * 4, 5);
    vignette(4);
  };

  S.diner = function (t, s) {
    shadeRect(0, 0, W, 70, function (x, y) { return 3.2 + ((x >> 4) % 2 ? 0.2 : 0); });
    // menu boards
    for (var m = 0; m < 5; m++) { rect(8 + m * 18, 8, 14, 26, 8); for (var l = 0; l < 5; l++) vline(11 + m * 18 + (l % 2) * 6, 11, 30 - l * 2, 4); }
    // shelf with a radio
    rect(104, 14, 48, 3, 2); rect(118, 6, 22, 8, 1); for (var g = 0; g < 8; g++) pset(120 + g * 2, 9, 5); pset(136, 8, Math.sin(t / 300) > 0 ? 9 : 4);
    rect(104, 24, 10, 12, 6); rect(116, 26, 8, 10, 7); rect(126, 22, 12, 14, 5);
    if (s.nagiThere !== false) person('nagi', 64, 34);
    // pots with steam
    for (var p = 0; p < 2; p++) { var px0 = 22 + p * 98; rect(px0, 58, 22, 12, 2); hline(px0, px0 + 21, 58, 5);
      for (var st = 0; st < 6; st++) { var sy = 56 - ((t / 40 + st * 7 + p * 13) % 30); pset(px0 + 6 + st * 2 + Math.round(Math.sin(sy / 4) * 2), Math.round(sy), 7); } }
    // counter
    shadeRect(0, 70, W, 50, function (x, y) { return y < 78 ? 6 - (y - 70) / 8 : 2.6 - (y - 78) / 42; }); hline(0, W - 1, 70, 8);
    rect(50, 72, 12, 6, 9); rect(51, 71, 10, 2, 7); rect(96, 72, 12, 6, 9); hline(58, 70, 69, 5);
    lamp(80, 20, 70, 1.2);
    vignette(4);
  };

  S.office = function (t, s) {
    shadeRect(0, 0, W, 76, function (x, y) { return 3 - y / 120 + (hash(x >> 3, y >> 3) > 0.7 ? 0.2 : 0); });
    // signal chart on the wall
    rect(8, 8, 40, 34, 9); frame(8, 8, 40, 34, 2);
    for (var r = 0; r < 3; r++) { var y = 13 + r * 9; if (r === 0) rect(12, y, 14, 3, 1); if (r === 1) { rect(12, y, 3, 3, 1); rect(17, y, 3, 3, 1); rect(22, y, 3, 3, 1); } if (r === 2) { rect(12, y, 9, 3, 1); rect(23, y, 9, 3, 1); } hline(34, 44, y + 1, 4); }
    // the horn lever
    rect(60, 14, 16, 30, 2); frame(60, 14, 16, 30, 5); line(68, 34, s.leverDown ? 74 : 62, s.leverDown ? 44 : 20, 6); line(69, 34, s.leverDown ? 75 : 63, s.leverDown ? 44 : 20, 7); disc(s.leverDown ? 74 : 62, s.leverDown ? 44 : 20, 2, 8);
    // coat hooks with cotton work gloves
    hline(84, 108, 14, 4); for (var h = 0; h < 3; h++) { vline(88 + h * 9, 14, 18, 5); rect(86 + h * 9, 18, 5, 7, 8); }
    // window into the freezer corridor and the freezer door with padlock
    rect(116, 6, 40, 66, 1); rect(118, 8, 36, 64, 7); shadeRect(120, 10, 32, 60, function (x, y) { return 7.6 + (hash(x, y) > 0.85 ? 1.2 : 0); });
    rect(131, 34, 10, 8, 3); ring(136, 32, 3, 3); if (s.padlockOpen) line(139, 32, 143, 26, 3);
    // desk with ledger
    shadeRect(0, 76, W, 44, function (x, y) { return 4.2 - (y - 76) / 44 * 2; }); hline(0, W - 1, 76, 6);
    rect(20, 80, 40, 22, 1); poly([[22, 82], [40, 81], [40, 100], [22, 100]], 8); poly([[41, 81], [58, 82], [58, 100], [41, 100]], 9);
    for (var l = 0; l < 6; l++) { hline(25, 37, 85 + l * 3, 5); hline(44, 55, 85 + l * 3, 5); }
    rect(80, 84, 14, 10, 5); disc(87, 89, 3, 8); // kettle/heater
    rect(104, 90, 40, 6, 3); // bench
    lamp(40, 70, 50, 1.2);
    vignette(4);
  };

  S.freezer = function (t, s) {
    // white frosty room, cold light
    shadeRect(0, 0, W, H, function (x, y) { return 6.4 - Math.abs(x - 80) / 160 * 2 - y / 200 + (hash(x, y) > 0.93 ? 1.6 : 0); });
    // shelves of crates
    for (var c = 0; c < 2; c++) { var sx = c ? 116 : 6; for (var r = 0; r < 4; r++) { rect(sx, 10 + r * 20, 38, 3, 4); for (var k = 0; k < 3; k++) { rect(sx + 2 + k * 12, 1 + r * 20, 10, 9, 5); frame(sx + 2 + k * 12, 1 + r * 20, 10, 9, 3); hline(sx + 3 + k * 12, sx + 10 + k * 12, 1 + r * 20, 9); } } }
    // the door (inside view): no handle
    rect(56, 14, 48, 86, 5); frame(56, 14, 48, 86, 3); for (var y = 18; y < 98; y += 8) hline(58, 101, y, 6);
    if (s.frost3) { text('3', 74, 34, 9, 2); hline(73, 86, 50, 8); }
    // thermometer
    rect(110, 18, 4, 20, 9); frame(110, 18, 4, 20, 3); rect(111, 30, 2, 7, 2);
    // floor
    shadeRect(0, 100, W, 20, function (x, y) { return 5 - (y - 100) / 20; });
    if (s.drag) for (var dl = 0; dl < 2; dl++) for (var dx = 30; dx < 128; dx++) if (hash(dx, dl) > 0.15) pset(dx, 107 + dl * 6 + Math.round(Math.sin(dx / 14)), 3);
    if (s.body) {
      // victim sitting slumped against the door
      poly([[64, 98], [96, 98], [92, 80], [70, 78]], 4); // jacket
      disc(80, 74, 6, 6); rect(74, 70, 12, 3, 5);       // head, hair
      line(70, 82, 62, 70, 4); disc(62, 68, 1, 7);     // arm raised to the door
      poly([[64, 98], [52, 104], [58, 106], [72, 100]], 3); poly([[96, 98], [108, 104], [102, 106], [88, 100]], 3);
      for (var b = 0; b < 14; b++) pset(76 + Math.floor(hash(b, 41) * 10), 66 + Math.floor(hash(b, 42) * 8), b % 3 ? P : PD);
      for (var d = 0; d < 8; d++) pset(70 + Math.floor(hash(d, 43) * 22), 99 + Math.floor(hash(d, 44) * 2), PD);
    }
    // frost breath
    if (s.breath) for (var bb = 0; bb < 10; bb++) pset(30 + bb * 3 + Math.round(Math.sin(t / 300 + bb) * 2), 60 - bb, 9);
    vignette(3);
  };

  S.boat = function (t, s) {
    skyAndSea(t, 60, {});
    // other boats far
    for (var b = 0; b < 4; b++) { var bx = 10 + b * 40; hline(bx, bx + 20, 58, 1); vline(bx + 10, 44, 58, 2); pset(bx + 10, 43, Math.sin(t / 500 + b) > 0 ? 9 : 6); }
    // deck
    poly([[0, 86], [160, 80], [160, 120], [0, 120]], 3); shadeRect(0, 90, W, 30, function (x, y) { return 3.4 - (y - 90) / 30 + (x % 9 === 0 ? -0.6 : 0); });
    hline(0, W - 1, 86, 6);
    // wheelhouse with captain in the window
    rect(84, 30, 64, 56, 2); frame(84, 30, 64, 56, 4); rect(90, 36, 52, 22, 6);
    if (s.captain !== false) person('sengoku', 100, 36, {});
    rect(90, 36, 52, 2, 3);
    // horn on the mast
    vline(70, 10, 86, 4); poly([[71, 20], [80, 16], [80, 26], [71, 23]], 8); if (s.horn && Math.floor(t / 200) % 2) for (var h = 0; h < 3; h++) ring(86, 21, 3 + h * 4, 7);
    // ropes and a life ring
    ring(30, 98, 7, 8); ring(30, 98, 4, 3); for (var r = 0; r < 20; r++) pset(46 + r, 104 + Math.round(Math.sin(r / 3) * 2), 7);
    if (s.hiyama) person('hiyama', 20, 54, {});
    vignette(4);
  };

  S.cu_lever = function (t, s) {
    // office wall, the slotted iron plate, the arm, and a frosted grip with the grain of a leather glove in it
    shadeRect(0, 0, W, H, function (x, y) { return 2.5 + ((x >> 4) % 2 ? 0.15 : 0) - y / H * 0.5; });
    rect(44, 10, 46, 100, 3); frame(44, 10, 46, 100, 5); frame(46, 12, 42, 96, 2);
    [[50, 16], [84, 16], [50, 104], [84, 104]].forEach(function (b) { disc(b[0], b[1], 2, 6); pset(b[0], b[1], 2); });
    rect(63, 22, 8, 74, 0); vline(62, 22, 95, 5); vline(71, 22, 95, 2);
    poly([[62, 92], [72, 92], [118, 48], [108, 40]], 5); line(63, 92, 109, 41, 7); line(72, 92, 117, 49, 2);
    disc(67, 90, 7, 4); ring(67, 90, 7, 6); disc(67, 90, 2, 1);
    // the grip: a fat wooden cylinder, white with frost
    poly([[98, 40], [128, 12], [144, 28], [114, 57]], 8); line(98, 40, 128, 12, 10); line(114, 57, 144, 28, 5); line(128, 12, 144, 28, 9);
    for (var y = 12; y < 58; y++) for (var x = 98; x < 145; x++) {
      if (pget(x, y) !== 8) continue;
      var u = (x - 98) + (40 - y), v = (x - 98) - (40 - y);        // along / across the grip
      var pressed = false;
      for (var f = 0; f < 4; f++) { var c = 12 + f * 13; if (Math.abs(u - c) < 5 && v > -2 && v < 28) pressed = true; }
      if (pressed) pset(x, y, (((u >> 1) + (v >> 1)) % 2) ? 5 : 7);  // fine lattice where each finger was
      else if (hash(x, y) > 0.72) pset(x, y, hash(y, x) > 0.5 ? 10 : 9);
    }
    // cold air falling off the metal
    for (var k = 0; k < 14; k++) { var fy = (hash(k, 61) * 60 + t * 0.012) % 60; pset(98 + hash(k, 62) * 48, 50 + fy, 6); }
    vignette(3);
  };
  // the inside of the freezer door: frost all over, and low down a finger has drawn a 3
  S.cu_frost = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 7.4 - Math.abs(x - 80) / 160 - y / 260 + (hash(x, y) > 0.9 ? 2 : 0) + (hash(x >> 2, y >> 2) > 0.8 ? 0.7 : 0); });
    vline(130, 0, H, 4); vline(131, 0, H, 5); rect(132, 0, 28, H, 5);
    for (var h = 0; h < 3; h++) { rect(120, 22 + h * 26, 12, 8, 5); frame(120, 22 + h * 26, 12, 8, 4); }
    for (var k = 0; k < 5; k++) hline(0, 129, 8 + k * 26, 6);
    // the mark, half filled with new frost
    [[66, 62, 86, 62], [86, 62, 76, 74], [76, 74, 84, 76], [84, 76, 88, 84], [88, 84, 82, 92], [82, 92, 68, 91]].forEach(function (q) { for (var d = 0; d < 3; d++) line(q[0], q[1] + d, q[2], q[3] + d, 4); });
    for (var f = 0; f < 90; f++) pset(64 + Math.floor(hash(f, 71) * 28), 60 + Math.floor(hash(f, 72) * 36), 8);
    for (var g = 0; g < 5; g++) line(96 + g * 3, 70 + g * 2, 100 + g * 3, 98 + g, 5);   // scratches of cold fingers
    vignette(3);
  };
  S.cu_notebook = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 2.2; });
    poly([[24, 10], [136, 12], [134, 112], [22, 110]], 9);
    for (var l = 0; l < 9; l++) hline(30, 128, 20 + l * 10, 7);
    for (var c = 0; c < 22; c++) if (hash(c, 51) > 0.3) rect(34 + c * 4, 34, 2, 3, 2);
    text('1200', 40, 52, 1, 2); for (var c2 = 0; c2 < 12; c2++) rect(40 + c2 * 6, 74, 3, 3, 3);
    line(36, 66, 120, 64, 1);
    for (var c3 = 0; c3 < 18; c3++) if (hash(c3, 57) > 0.25) rect(36 + c3 * 5, 96, 3, 2, 6);
  };

  // ==================================================================== EPISODE 3 — shotengai
  NPC_LOOK.chiyo = { top: ['....KK....', '...HHHH...'], pal: { K: '8', H: '8', F: '7', E: '0', C: '6', D: '5', S: '8', L: '4', B: '2', N: '7', A: '6', G: '3' } };
  NPC_LOOK.mamiya = { top: ['..KKKKK...', '.KKKKKKK..'], pal: { K: '1', H: '8', F: '7', E: '0', C: '7', D: '6', S: '3', L: '3', B: '1', N: '7', A: '6', G: '3' } };
  NPC_LOOK.manabu = { top: ['..H.HH.H..', '..HHHHHH..'], pal: { K: '7', H: '7', F: '7', E: '0', C: '5', D: '4', S: '1', L: '2', B: '9', N: '7', A: '5', G: '3' } };
  NPC_LOOK.master = { top: ['..KKKKKK..', '..HHHHHH..'], apron: true, pal: { K: '9', H: '2', F: '7', E: '0', C: '8', D: '7', S: '8', L: '2', B: '1', N: '7', A: '6', G: '3' } };
  NPC_LOOK.narumi = { top: ['...HHHH...', '..HHHHHH..'], collar: true, pal: { K: '1', H: '1', F: '7', E: '0', C: '2', D: '1', S: '9', L: '1', B: '0', N: '7', A: '2', G: '3' } };
  function shutter(x, y, w, h, base) {
    shadeRect(x, y, w, h, function (px, py) { return base + ((py - y) % 3 === 0 ? -0.9 : 0) + (hash(px >> 1, py) > 0.96 ? 0.5 : 0); });
    vline(x, y, y + h - 1, 2); vline(x + w - 1, y, y + h - 1, 2); hline(x, x + w - 1, y + h - 1, 2);
  }
  function paperLantern(cx, cy, t, lit) {
    ellipse(cx, cy, 5, 7, lit ? 8 : 5); hline(cx - 4, cx + 4, cy - 7, 2); hline(cx - 4, cx + 4, cy + 7, 2);
    for (var k = -4; k <= 4; k += 3) hline(cx - 4, cx + 4, cy + k, lit ? 7 : 4);
    if (lit) lamp(cx, cy, 20, 1.3 + Math.sin(t / 500) * 0.1);
  }
  S.shotengai = function (t, s) {
    var cam = Math.round(s.camX || 0);
    function X(wx) { return Math.round(wx - cam); }
    // arcade roof with dusk-lit skylights
    shadeRect(0, 0, W, 17, function (x, y) { var wx = x + cam; return 1.1 + (((wx + 400) % 30) < 24 && y > 3 && y < 13 ? (s.night ? 0.7 : 2.4) : 0); });
    for (var b = -30; b < 560; b += 30) { var bx = X(b); if (bx < -30 || bx > W + 30) continue; vline(bx, 0, 17, 3); line(bx, 16, bx + 15, 2, 3); }
    hline(0, W - 1, 17, 4);
    // back wall
    shadeRect(0, 18, W, 82, function (x, y) { var wx = x + cam; return 2.1 + ((wx >> 2) % 7 === 0 ? -0.3 : 0) - (y - 18) / 160; });
    // --- entrance arch (0..60)
    var ea = X(6); rect(ea, 20, 50, 10, 1); frame(ea, 20, 50, 10, 6); text('SHIOSAI', ea + 4, 22, 8);
    vline(ea, 30, 100, 4); vline(ea + 49, 30, 100, 4);
    shadeRect(Math.max(0, ea + 2), 32, 46, 68, function (x, y) { return 0.8 + (y - 32) / 68 * 0.8; });
    // --- closed shop (64..112)
    var c1 = X(64); rect(c1, 22, 48, 10, 3); text('KAWADA', c1 + 6, 24, 5); shutter(c1 + 2, 34, 44, 66, 3.4);
    // --- Shiosai Records (116..196)
    var rs = X(116);
    rect(rs, 20, 80, 14, 1); frame(rs, 20, 80, 14, 5);
    disc(rs + 9, 27, 5, 2); ring(rs + 9, 27, 5, 6); disc(rs + 9, 27, 1, 8); text('RECORDS', rs + 18, 24, 8);
    shutter(rs + 2, 36, 64, 64, s.shopShutter === false ? 1.2 : 4.2);
    if (s.shopShutter !== false) { rect(rs + 26, 56, 12, 14, 9); for (var nl = 0; nl < 3; nl++) hline(rs + 28, rs + 35, 59 + nl * 3, 3); }
    rect(rs + 68, 50, 10, 50, 2); frame(rs + 68, 50, 10, 50, 4); pset(rs + 70, 74, 7);   // side alley door
    if (s.sideOpen) { rect(rs + 69, 51, 8, 48, 6); lamp(rs + 73, 70, 14, 1.2); }
    // --- tobacco shop (200..244)
    var tb = X(200);
    rect(tb, 30, 44, 8, 8); text('TABAKO', tb + 4, 31, 2);
    rect(tb + 2, 40, 40, 60, 3); rect(tb + 6, 46, 32, 22, 7); lamp(tb + 22, 56, 22, 1.4);
    for (var tc = 0; tc < 5; tc++) rect(tb + 8 + tc * 6, 60, 4, 6, tc % 2 ? 4 : 2);
    rect(tb + 4, 68, 36, 4, 6); shutter(tb + 4, 72, 36, 28, 3);
    // --- post box (256)
    var pb = X(256);
    rect(pb - 5, 70, 11, 30, 6); disc(pb, 70, 5, 6); hline(pb - 4, pb + 4, 76, 1); rect(pb - 3, 82, 7, 5, 9);
    hline(pb - 2, pb + 2, 84, 4); vline(pb - 5, 70, 99, 4);
    // --- izakaya Maruya (270..350)
    var mr = X(270);
    rect(mr, 24, 80, 10, 2); text('MARUYA', mr + 22, 26, 8);
    rect(mr + 2, 36, 76, 64, 3);
    for (var lt = 0; lt < 8; lt++) vline(mr + 14 + lt * 7, 50, 99, 2);
    rect(mr + 12, 50, 52, 50, 6); lamp(mr + 38, 70, 34, 1.4);
    for (var lt2 = 0; lt2 < 8; lt2++) vline(mr + 14 + lt2 * 7, 50, 99, 3);
    for (var nr = 0; nr < 5; nr++) { rect(mr + 14 + nr * 10, 38, 9, 14, nr % 2 ? 2 : 1); }
    paperLantern(mr + 6, 50, t, true); paperLantern(mr + 72, 50, t, true);
    // --- closed cafe (356..404)
    var c2 = X(356); rect(c2, 24, 48, 10, 3); text('KISSA', c2 + 9, 26, 5); shutter(c2 + 2, 36, 44, 64, 3.2);
    // --- Narumi realty (408..470)
    var nm = X(408);
    rect(nm, 22, 62, 12, 9); text('NARUMI', nm + 13, 25, 1);
    rect(nm + 2, 36, 58, 64, 3);
    rect(nm + 6, 40, 34, 40, 7); lamp(nm + 23, 60, 26, 1.2);
    for (var gx = 0; gx < 4; gx++) for (var gy = 0; gy < 3; gy++) { rect(nm + 8 + gx * 8, 43 + gy * 12, 6, 9, 9); hline(nm + 9 + gx * 8, nm + 12 + gx * 8, 45 + gy * 12, 4); }
    rect(nm + 44, 46, 12, 54, 2); pset(nm + 46, 74, 7);
    // --- exit arch to the harbour (476..520)
    var xa = X(476); rect(xa, 20, 44, 10, 1); frame(xa, 20, 44, 10, 6); text('PORT', xa + 10, 22, 8);
    vline(xa, 30, 100, 4); vline(xa + 43, 30, 100, 4);
    shadeRect(Math.max(0, xa + 2), 32, 40, 68, function (x, y) { return 0.7 + (y - 32) / 68 * 0.6; });
    // hanging lamps
    [40, 150, 260, 370, 470].forEach(function (lp) { var l = X(lp); if (l < -40 || l > W + 40) return; vline(l, 17, 22, 4); rect(l - 2, 22, 5, 3, 9); lamp(l, 26, 30, 1.3); });
    // floor tiles
    shadeRect(0, 100, W, 20, function (x, y) { var wx = x + cam; return 3.4 - (y - 100) / 20 * 1.2 + ((((wx >> 3) + (y >> 2)) % 2) ? 0.35 : 0); });
    hline(0, W - 1, 100, 5);
    (s.npcs || []).forEach(function (n, k) { var d = s.rx !== undefined ? (s.rx < n.x ? -1 : 1) : (n.dir || -1); drawNpc(X(n.x), n.look, d, t, k); });
    drawRuka(s, cam, t, 104);
    vignette(3);
  };

  // shop floor, looking toward the lowered front shutter
  S.recshop = function (t, s) {
    shadeRect(0, 0, W, 72, function (x, y) { return 2.4 + ((x >> 3) % 2 ? 0.15 : 0) - y / 200; });
    // record wall left & right
    for (var side = 0; side < 2; side++) for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      var x0 = (side ? 118 : 4) + c * 10, y0 = 6 + r * 11;
      rect(x0, y0, 9, 10, 3 + ((c * 3 + r * 5 + side) % 5)); if ((c + r) % 2) { disc(x0 + 4, y0 + 5, 3, 1); pset(x0 + 4, y0 + 5, 8); }
    }
    // the front shutter (closed) with rails
    shutter(48, 8, 66, 64, s.open ? 2 : 4.6);
    rect(45, 6, 3, 68, 5); rect(114, 6, 3, 68, 5); rect(44, 4, 74, 4, 2);
    if (s.scrape) { hline(113, 117, 30, 9); hline(112, 116, 31, 8); pset(117, 29, 9); }
    // timer box on the wall to the right
    rect(120, 52, 14, 14, 6); frame(120, 52, 14, 14, 2); disc(127, 59, 3, 8); pset(127, 57, 1); pset(128, 58, 1);
    if (s.timerClean) ring(127, 59, 4, 9);
    // floor
    shadeRect(0, 72, W, 48, function (x, y) { return 3.6 - (y - 72) / 48 * 1.6 + (((x >> 4) + (y >> 3)) % 2 ? 0.3 : 0); });
    hline(0, W - 1, 72, 6);
    // record bins
    for (var bn = 0; bn < 2; bn++) { var bx = bn ? 122 : 6; rect(bx, 78, 32, 18, 2); frame(bx, 78, 32, 18, 5); for (var sl = 0; sl < 7; sl++) rect(bx + 2 + sl * 4, 72 + (sl % 3), 3, 8, 4 + sl % 4); }
    if (s.body !== false) {
      // where he lay: a stain that won't come out, and a white flower in a glass
      var ox = 62, oy = 92; ellipse(ox + 22, oy + 10, 9, 4, 2); ellipse(ox + 24, oy + 11, 5, 2, PD);
      rect(ox + 12, oy + 2, 5, 8, 6); vline(ox + 12, oy + 2, oy + 9, 9); vline(ox + 14, oy - 8, oy + 3, 4); disc(ox + 14, oy - 9, 2, 10); pset(ox + 14, oy - 9, 7); line(ox + 14, oy - 3, ox + 17, oy - 5, 4);
    }
    // fallen ladder
    line(70, 80, 112, 74, 7); line(72, 84, 114, 78, 7); for (var rg = 0; rg < 6; rg++) line(76 + rg * 7, 80 - rg, 76 + rg * 7, 84 - rg, 6);
    if (s.ladderMark) { pset(113, 75, 9); pset(114, 76, 9); }
    // door to the back room
    if (s.manabu) person('manabu', 2, 40);
    lamp(80, 4, 60, 1.0);
    vignette(4);
  };

  // back room: desk, turntable, the prepared record, back door with an outside padlock
  S.backroom = function (t, s) {
    shadeRect(0, 0, W, 74, function (x, y) { return 2.8 - y / 150 + (hash(x >> 2, y >> 2) > 0.9 ? 0.2 : 0); });
    // calendar
    rect(10, 8, 22, 26, 9); rect(10, 8, 22, 6, 3); text('1', 18, 16, 2); for (var cl = 0; cl < 3; cl++) hline(13, 29, 26 + cl * 2, 5);
    // shelf with boxes
    rect(38, 26, 50, 2, 4); for (var bx = 0; bx < 4; bx++) rect(40 + bx * 12, 14, 10, 12, 4 + bx % 3);
    // back door with hasp; padlock is on the outside (only a staple shows here)
    rect(114, 10, 34, 64, 3); frame(114, 10, 34, 64, 1); for (var dp = 0; dp < 4; dp++) hline(116, 145, 20 + dp * 14, 2);
    rect(116, 40, 4, 6, 6); pset(117, 42, 1);
    if (s.doorOpen) { rect(116, 12, 30, 60, 1); }
    // desk, turntable, record
    rect(4, 62, 96, 10, 5); hline(4, 99, 62, 7); rect(6, 72, 4, 28, 3); rect(94, 72, 4, 28, 3);
    rect(14, 52, 30, 10, 2); disc(26, 56, 6, 1); ring(26, 56, 6, 3); disc(26, 56, 1, 8); line(38, 53, 32, 57, 7);
    if (s.playing) { var a = t / 150; pset(Math.round(26 + Math.cos(a) * 4), Math.round(56 + Math.sin(a) * 2), 8); }
    rect(52, 50, 16, 12, 8); disc(60, 56, 4, 2); disc(60, 56, 1, 8);   // sleeve: Shiosai Waltz
    if (s.note !== false) { rect(70, 56, 10, 6, 9); hline(71, 78, 58, 4); }
    // phone
    rect(84, 56, 12, 6, 1); rect(85, 53, 10, 3, 1);
    shadeRect(0, 74, W, 46, function (x, y) { return 3 - (y - 74) / 46 * 1.4; }); hline(0, W - 1, 74, 5);
    if (s.bag) { poly([[102, 80], [124, 80], [126, 100], [100, 100]], 7); hline(102, 124, 80, 9); line(107, 80, 110, 74, 5); line(119, 80, 116, 74, 5); hline(110, 116, 74, 5); rect(106, 87, 14, 6, 9); hline(108, 118, 89, 3); }
    lamp(50, 30, 50, 1.0);
    vignette(4);
  };

  S.maruya = function (t, s) {
    shadeRect(0, 0, W, 70, function (x, y) { return 3.4 + ((x >> 2) % 6 === 0 ? -0.6 : 0); });
    // menu strips
    for (var m = 0; m < 9; m++) { rect(6 + m * 10, 6, 7, 26, 8); for (var l = 0; l < 4; l++) hline(8 + m * 10, 10 + m * 10, 9 + l * 5, 3); }
    // bottles shelf
    rect(98, 20, 58, 2, 2); for (var bt = 0; bt < 7; bt++) { rect(100 + bt * 8, 8, 5, 12, bt % 2 ? 2 : 4); rect(101 + bt * 8, 5, 3, 3, 3); }
    paperLantern(112, 40, t, true); paperLantern(144, 40, t, true);
    if (s.masterThere !== false) person('master', 64, 32);
    // counter
    shadeRect(0, 64, W, 56, function (x, y) { return y < 72 ? 6.4 - (y - 64) / 8 : 2.4 - (y - 72) / 48; }); hline(0, W - 1, 64, 8);
    rect(20, 58, 10, 6, 7); rect(22, 55, 6, 3, 8); rect(120, 58, 8, 6, 9); rect(132, 60, 14, 4, 8);
    if (s.slip) { rect(84, 66, 10, 6, 9); hline(85, 92, 68, 4); }
    vignette(4);
  };

  S.narumi = function (t, s) {
    shadeRect(0, 0, W, 72, function (x, y) { return 4 - y / 160; });
    for (var gx = 0; gx < 6; gx++) for (var gy = 0; gy < 3; gy++) { rect(6 + gx * 10, 6 + gy * 14, 8, 11, 9); hline(7 + gx * 10, 12 + gx * 10, 9 + gy * 14, 4); hline(7 + gx * 10, 11 + gx * 10, 12 + gy * 14, 5); }
    rect(110, 8, 40, 24, 1); text('SOLD', 118, 16, 8);
    if (s.narumiThere !== false) person('narumi', 64, 34);
    shadeRect(0, 66, W, 54, function (x, y) { return y < 72 ? 7 : 3 - (y - 72) / 60; }); hline(0, W - 1, 66, 9);
    rect(30, 67, 26, 4, 9); rect(110, 67, 20, 4, 8); disc(136, 68, 2, 2);
    vignette(4);
  };

  S.cu_card = function (t, s) {
    shadeRect(0, 0, W, H, function () { return 2.2; });
    shadeRect(18, 14, 124, 92, function (x, y) { return 8.6 + (hash(x, y) > 0.95 ? -0.8 : 0); });
    frame(18, 14, 124, 92, 6);
    rect(118, 20, 18, 22, 5); frame(118, 20, 18, 22, 3); disc(127, 31, 5, 7);
    ring(98, 32, 12, 3); ring(98, 32, 10, 3); text('1.13', 87, 29, 2);
    for (var wv = 0; wv < 4; wv++) hline(122, 140, 48 + wv * 2, 4);
    for (var ln = 0; ln < 6; ln++) { var lw = 70 + (ln * 23) % 30; for (var xx = 26; xx < 26 + lw; xx += 2) if (hash(xx, ln) > 0.25) pset(xx, 58 + ln * 7, 2); }
    if (s.postmark) { ring(98, 32, 14, 9); ring(98, 32, 15, 9); }
    vignette(3);
  };

  // the plate on the old post box
  S.cu_post = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 4.2 - Math.abs(x - 70) / 30 + (hash(x >> 1, y >> 1) > 0.93 ? -0.6 : 0); });
    rect(40, 12, 80, 12, 1); frame(38, 10, 84, 16, 6); hline(40, 119, 24, 8);
    rect(42, 38, 78, 54, 9); frame(42, 38, 78, 54, 3); text('1', 50, 46, 3); text('2', 50, 60, 3); text('3', 50, 74, 3);
    text(' 9:30', 72, 46, 1); text('14:00', 72, 60, 1); text('19:30', 72, 74, 1); hline(48, 113, 56, 7); hline(48, 113, 70, 7);
    [[45, 41], [116, 41], [45, 88], [116, 88]].forEach(function (b) { pset(b[0], b[1], 4); });
    vignette(3);
  };
  // slips pinned to the wall of Maruya
  S.cu_slips = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 3.2 + ((x >> 3) % 2 ? 0.2 : 0); });
    [[14, '19:05', '22:40'], [62, '21:34', ''], [110, '1.11', '']].forEach(function (q, k) {
      var x = q[0]; rect(x, 22 + (k % 2) * 2, 40, 76, 9); rect(x, 22 + (k % 2) * 2, 40, 3, 6); disc(x + 20, 22 + (k % 2) * 2, 2, 1);
      text(q[1], x + 6, 34, 1); for (var l = 0; l < 4; l++) for (var i = 0; i < 28 - (l * 7) % 12; i += 2) if (hash(x + i, l) > 0.3) pset(x + 6 + i, 50 + l * 7, 3);
      if (q[2]) text(q[2], x + 6, 84, 2);
    });
    vignette(3);
  };
  // what the police gave back
  S.cu_bag = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 3 + (hash(x >> 3, y >> 2) > 0.7 ? 0.3 : 0); });
    ring(34, 34, 10, 9); ring(34, 34, 9, 7); ring(58, 34, 10, 9); ring(58, 34, 9, 7); hline(44, 48, 32, 9); line(24, 30, 14, 26, 7); line(68, 30, 78, 26, 7); line(54, 28, 60, 38, 10); line(60, 34, 65, 31, 10);
    rect(20, 66, 46, 30, 1); frame(20, 66, 46, 30, 4); hline(22, 63, 80, 3);
    shadeRect(90, 12, 46, 44, function () { return 9; }); for (var l = 0; l < 5; l++) for (var i = 0; i < 34 - (l * 9) % 14; i += 2) if (hash(i, l + 80) > 0.25) pset(96 + i, 20 + l * 7, 3); ring(126, 46, 5, 5);
    ring(102, 74, 7, 8); ring(102, 74, 6, 6); rect(109, 73, 20, 3, 8); rect(122, 76, 2, 4, 8); rect(126, 76, 2, 3, 8); poly([[94, 82], [104, 84], [100, 92], [90, 90]], 9); hline(94, 99, 87, 3);
    vignette(3);
  };

  S.cu_shuttertimer = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 2.6 + (hash(x >> 2, y >> 2) > 0.8 ? 0.3 : 0); });
    rect(30, 14, 100, 92, 6); frame(30, 14, 100, 92, 2);
    // dust everywhere except the dial
    for (var d = 0; d < 400; d++) { var dx = 32 + Math.floor(hash(d, 3) * 96), dy = 16 + Math.floor(hash(d, 4) * 88); if (Math.hypot(dx - 80, dy - 56) > 30) pset(dx, dy, 8); }
    disc(80, 56, 26, 7); ring(80, 56, 26, 3);
    for (var k = 0; k < 24; k++) { var a = k / 24 * 6.283 - 1.571; pset(Math.round(80 + Math.cos(a) * 22), Math.round(56 + Math.sin(a) * 22), k % 6 ? 4 : 1); }
    text('22:00', 66, 82, 1);
    var ang = 22 / 24 * 6.283 - 1.571; line(80, 56, Math.round(80 + Math.cos(ang) * 18), Math.round(56 + Math.sin(ang) * 18), 1); disc(80, 56, 2, 2);
    text('SHUTTER', 59, 20, 3);
    vignette(3);
  };

  S.cu_contract = function (t, s) {
    shadeRect(0, 0, W, H, function () { return 2; });
    shadeRect(28, 6, 104, 108, function (x, y) { return 9 + (hash(x, y) > 0.97 ? -1 : 0); });
    text('KEIYAKU', 59, 12, 2); hline(40, 120, 21, 4);
    for (var ln = 0; ln < 8; ln++) for (var xx = 38; xx < 122; xx += 2) if (hash(xx, ln + 40) > 0.3) pset(xx, 28 + ln * 6, 5);
    text('1.11', 40, 80, 3);
    for (var sx = 70; sx < 112; sx += 2) if (hash(sx, 91) > 0.2) pset(sx, 92 + ((sx >> 2) % 2), 1);
    ring(116, 94, 6, 5); ring(116, 94, 5, 5); pset(116, 94, 5);
    vignette(3);
  };

  // ==================================================================== EPISODE 4 — the cape, the hut, the pass
  NPC_LOOK.iseki = { top: ['...HHHH...', '..HHHHHH..'], apron: true, pal: { K: '3', H: '3', F: '6', E: '0', C: '4', D: '3', S: '6', L: '2', B: '1', N: '6', A: '7', G: '3' } };
  NPC_LOOK.mashiba = { top: ['..KKKKKK..', 'KKKKKKKK..'], pal: { K: '8', H: '2', F: '7', E: '0', C: '6', D: '5', S: '2', L: '3', B: '1', N: '7', A: '6', G: '3' } };
  function snowfall(t, amt) {
    for (var i = 0; i < (amt || 60); i++) { var sx = Math.floor((hash(i, 71) * 200 + Math.sin(t / 900 + i) * 6) % W), sy = Math.floor((hash(i, 72) * 140 + t * (0.012 + hash(i, 73) * 0.01)) % 130) - 5; pset(sx, sy, hash(i, 74) > 0.5 ? 10 : 8); }
  }
  S.cape = function (t, s) {
    var cam = Math.round(s.camX || 0);
    function X(wx) { return Math.round(wx - cam); }
    shadeRect(0, 0, W, 64, function (x, y) { return 0.5 + y / 64 * 1.8; });
    for (var i = 0; i < 40; i++) { var sx = Math.floor((hash(i, 81) * 320 - cam * 0.1) % 320); if (sx < 0) sx += 320; if (sx < W && Math.sin(t / 600 + i) > 0) pset(sx, Math.floor(hash(i, 82) * 40), 6); }
    // the lighthouse far back, lit, with the beam sweeping
    var lx = 24 - Math.round(cam * 0.12);
    poly([[lx - 26, 64], [lx - 6, 52], [lx + 16, 54], [lx + 40, 64]], 1); vline(lx, 40, 52, 7); vline(lx + 1, 40, 52, 6); pset(lx, 39, 10);
    var ang = t * 0.0007; if (Math.cos(ang) > 0.8) lamp(lx, 39, 16, 2); else line(lx, 39, lx + Math.round(Math.sin(ang) * 40), 39 + Math.round(Math.cos(ang) * 4), 5);
    // the mountain (Kirimi) far right
    poly([[150 - Math.round(cam * 0.2), 64], [230 - Math.round(cam * 0.2), 18], [330 - Math.round(cam * 0.2), 64]], 2);
    // sea
    shadeRect(0, 64, W, 18, function (x, y) { return 1.4 - (y - 64) / 18 * 0.5; });
    for (var q = 0; q < 22; q++) { var wy = 66 + Math.floor(hash(q, 83) * 14), wx = Math.floor((hash(q, 84) * 400 + t * 0.006 - cam * 0.6) % 400); if (wx >= 0 && wx < W) hline(wx, wx + 2 + q % 3, wy, 3); }
    // the grassy edge of the cape between the sea and the path
    for (var gy = 82; gy < 100; gy++) for (var gx0 = 0; gx0 < W; gx0++) { var gw = gx0 + cam, edge = 83 + Math.round(Math.sin(gw / 17) * 1.5 + Math.sin(gw / 7)); if (gy < edge) gray(gx0, gy, 0.9); else gray(gx0, gy, 1.1 + (gy - edge) / 17 * 1.1 + (hash(gw, gy) > 0.86 ? 0.9 : 0)); }
    // rocks
    [[60, 6], [150, 9], [230, 5]].forEach(function (r) { var rx = X(r[0]); poly([[rx, 84], [rx + r[1], 76], [rx + r[1] * 2 + 4, 84]], 1); });
    // Yasu's light truck
    var tk = X(14); rect(tk, 80, 40, 16, 6); rect(tk + 26, 72, 14, 10, 6); rect(tk + 28, 74, 9, 5, 2); disc(tk + 8, 97, 4, 0); disc(tk + 32, 97, 4, 0); hline(tk, tk + 39, 80, 8);
    if (s.truckLights !== false) lamp(tk + 40, 88, 22, 1.4);
    // guard posts along the path
    for (var g = 80; g < 330; g += 40) { var gx = X(g); vline(gx, 90, 100, 5); pset(gx, 89, 8); }
    // the hut
    var hx = X(300);
    rect(hx, 58, 46, 42, 3); poly([[hx - 4, 58], [hx + 23, 44], [hx + 50, 58]], 2);
    for (var b = 0; b < 46; b += 5) vline(hx + b, 60, 99, 2);
    rect(hx + 6, 66, 12, 10, s.hutLit === false ? 1 : 7); if (s.hutLit !== false) lamp(hx + 12, 71, 20, 1.3);
    rect(hx + 26, 70, 12, 30, 1); if (s.doorOpen) rect(hx + 27, 71, 10, 29, 6);
    vline(hx + 40, 40, 58, 4); hline(hx + 36, hx + 44, 42, 4);   // antenna
    // ground with tyre tracks
    shadeRect(0, 100, W, 20, function (x, y) { var wx = x + cam; return 2.8 - (y - 100) / 20 * 1.0 + (hash(wx >> 1, y) > 0.9 ? 0.4 : 0); });
    hline(0, W - 1, 100, 4);
    if (s.tracks !== false) for (var tx = 250; tx < 300; tx += 3) { var px0 = X(tx); hline(px0, px0 + 1, 108, 1); hline(px0, px0 + 1, 113, 1); if (tx % 6 === 0) { pset(px0, 107, 0); pset(px0, 114, 0); } }
    (s.npcs || []).forEach(function (n, k) { var d = s.rx !== undefined ? (s.rx < n.x ? -1 : 1) : (n.dir || -1); drawNpc(X(n.x), n.look, d, t, k); });
    drawRuka(s, cam, t, 104);
    fog(t, 50, 104, 0.8);
    vignette(3);
  };

  S.hut = function (t, s) {
    shadeRect(0, 0, W, 76, function (x, y) { return 2.6 + ((x % 9) === 0 ? -0.6 : 0) - y / 200; });
    // window to the sea with the beam passing
    rect(10, 10, 36, 26, 1); frame(10, 10, 36, 26, 4); vline(28, 10, 35, 4);
    var ang = t * 0.0007; if (Math.cos(ang) > 0.7) light(11, 11, 34, 24, function () { return 1.2; });
    // hanging net
    for (var nx = 54; nx < 96; nx += 4) line(nx, 6, nx + 6, 30, 5); for (var ny = 10; ny < 30; ny += 5) hline(54, 100, ny, 4);
    // shelf + radio-cassette
    rect(106, 24, 48, 2, 4); rect(110, 12, 34, 12, 1); frame(110, 12, 34, 12, 5);
    disc(117, 18, 3, 3); disc(137, 18, 3, 3); rect(123, 15, 8, 5, 6); pset(127, 13, s.radioOn ? (Math.floor(t / 400) % 2 ? 9 : 6) : 2);
    // stove
    rect(116, 44, 20, 30, 2); frame(116, 44, 20, 30, 4); rect(121, 56, 10, 6, s.stoveLit === false ? 1 : 9); vline(125, 30, 44, 3);
    if (s.stoveLit !== false) lamp(126, 59, 24, 1.3);
    // table with two cups and a notebook
    rect(30, 60, 56, 6, 5); hline(30, 85, 60, 7); rect(34, 66, 3, 20, 3); rect(80, 66, 3, 20, 3);
    rect(40, 55, 5, 5, 8); rect(52, 55, 5, 5, 8); pset(45, 57, 8); pset(57, 57, 8);
    if (s.note !== false) { rect(66, 56, 12, 4, 9); hline(67, 76, 57, 4); }
    // floor
    shadeRect(0, 76, W, 44, function (x, y) { return 3.2 - (y - 76) / 44 * 1.4 + ((y % 6) === 0 ? -0.5 : 0); });
    hline(0, W - 1, 76, 6);
    if (s.yasu) person('yasu', 0, 44);
    if (s.blood) { ellipse(112, 82, 4, 2, PD); pset(118, 74, P); pset(117, 73, P); pset(108, 85, PD); }
    if (s.chair) { rect(84, 92, 4, 12, 5); hline(88, 104, 93, 6); hline(88, 104, 102, 6); rect(88, 95, 8, 6, 4); line(104, 93, 110, 90, 5); line(104, 102, 110, 105, 5); }
    if (s.body !== false) {
      ellipse(94, 104, 14, 4, PD); ellipse(92, 104, 9, 2, P);
      poly([[52, 100], [96, 96], [100, 104], [56, 108]], 1); disc(100, 98, 5, 1); rect(46, 100, 8, 3, 1);   // the captain, in shadow
      hline(54, 92, 99, 2);
    }
    lamp(80, 30, 60, 0.8);
    vignette(4);
  };

  S.pass = function (t, s) {
    shadeRect(0, 0, W, 70, function (x, y) { return 0.8 + y / 70 * 1.4; });
    poly([[0, 70], [40, 20], [90, 60], [130, 14], [160, 40], [160, 70]], 2);
    poly([[36, 26], [40, 20], [46, 27]], 8); poly([[124, 20], [130, 14], [137, 22]], 8);
    shadeRect(0, 70, W, 50, function (x, y) { return 6.6 - (y - 70) / 50 * 1.6 + (hash(x, y) > 0.95 ? 0.6 : 0); });
    // the drive-in
    rect(14, 46, 76, 40, 3); poly([[10, 46], [52, 34], [94, 46]], 8);
    rect(22, 56, 34, 16, s.lit === false ? 1 : 7); if (s.lit !== false) lamp(39, 64, 26, 1.4);
    rect(62, 58, 14, 28, 1); rect(20, 36, 40, 8, 1); text('KIRIMI', 22, 37, 9);
    // the truck
    rect(100, 64, 44, 22, 6); rect(144, 70, 14, 16, 5); rect(146, 72, 9, 6, 2); disc(110, 87, 4, 0); disc(150, 87, 4, 0);
    hline(100, 143, 64, 8); text('KK', 112, 72, 3);
    // Iseki's van with chains
    if (s.shed) { rect(0, 62, 11, 22, 2); poly([[0, 58], [12, 62], [0, 63]], 1); rect(4, 70, 5, 14, 1); }
    if (s.relay) { rect(8, 96, 34, 14, 7); rect(34, 98, 7, 6, 2); disc(15, 111, 3, 0); disc(35, 111, 3, 0); text('FM', 13, 99, 2); vline(20, 84, 96, 5); hline(16, 24, 86, 5); }
    if (s.van !== false) { rect(70, 78, 28, 12, 4); rect(72, 80, 8, 5, 2); disc(76, 91, 3, 0); disc(92, 91, 3, 0); pset(76, 88, 8); pset(92, 88, 8); }
    snowfall(t, 70);
    vignette(3);
  };

  S.drivein = function (t, s) {
    shadeRect(0, 0, W, 70, function (x, y) { return 3.6 + ((x >> 3) % 2 ? 0.15 : 0); });
    // window with snow
    rect(6, 8, 50, 30, 1); frame(6, 8, 50, 30, 6);
    for (var i = 0; i < 26; i++) { var sx = 7 + Math.floor((hash(i, 91) * 48 + Math.sin(t / 500 + i) * 2) % 48), sy = 9 + Math.floor((hash(i, 92) * 30 + t * 0.015) % 28); pset(sx, sy, 9); }
    // menu strip
    for (var m = 0; m < 6; m++) { rect(62 + m * 12, 6, 10, 14, 8); hline(64 + m * 12, 69 + m * 12, 10, 4); hline(64 + m * 12, 68 + m * 12, 14, 4); }
    if (s.photoGone) { rect(99, 23, 16, 14, 6); frame(99, 23, 16, 14, 5); pset(107, 21, 9); }
    // AM radio on the shelf
    rect(118, 28, 38, 2, 4); rect(124, 18, 26, 10, 2); frame(124, 18, 26, 10, 5);
    hline(126, 140, 22, 6); pset(126 + (s.dialAM === false ? 12 : 3), 21, 9); pset(126 + (s.dialAM === false ? 12 : 3), 23, 9); disc(145, 23, 2, 6);
    if (s.isekiThere !== false) person('iseki', 64, 32);
    if (s.mashiba) person('mashiba', 118, 36);
    // counter
    shadeRect(0, 64, W, 56, function (x, y) { return y < 72 ? 6.2 - (y - 64) / 8 : 2.6 - (y - 72) / 48; }); hline(0, W - 1, 64, 8);
    rect(10, 56, 16, 8, 2); rect(12, 54, 6, 2, 7); pset(22, 58, 9);    // register
    rect(40, 56, 8, 8, 6); rect(41, 53, 6, 3, 2);                         // coffee pot
    if (s.slip) { rect(96, 66, 10, 6, 9); hline(97, 104, 68, 4); }
    lamp(80, 20, 70, 1.1);
    vignette(4);
  };

  S.cu_areamap = function (t, s) {
    shadeRect(0, 0, W, H, function () { return 2; });
    shadeRect(14, 8, 132, 104, function (x, y) { return 8.6 + (hash(x, y) > 0.96 ? -0.8 : 0); });
    // coastline
    for (var y = 10; y < 110; y++) { var cx = 48 + Math.round(Math.sin(y / 9) * 6); hline(16, cx, y, 6); }
    // lighthouse and reception rings
    disc(52, 70, 2, 1); for (var r = 14; r <= 50; r += 12) ring(52, 70, r, 4);
    // mountain range and its shadow (hatched)
    for (var k = 0; k < 4; k++) poly([[96 + k * 10, 46], [104 + k * 10, 30], [112 + k * 10, 46]], 3);
    for (var hy = 48; hy < 104; hy += 2) for (var hx = 104 + (hy % 4); hx < 142; hx += 4) pset(hx, hy, 5);
    // the pass
    line(118, 62, 124, 68, 1); line(124, 62, 118, 68, 1);
    if (!s.places) text('KIRIMI', 104, 74, 1);
    disc(70, 84, 1, 1); if (!s.places) text('HUT', 64, 88, 2);
    text('FM', 44, 40, 1);
    // the places of the route sheet: a letter, and the numbers of the times put there
    (s.places || []).forEach(function (p) { rect(p.x - 5, p.y - 5, 11, 11, p.n ? 1 : 10); frame(p.x - 5, p.y - 5, 11, 11, 1); text(p.id, p.x - 2, p.y - 3, p.n ? 10 : 1); if (p.n) text(p.n, p.x + 8, p.y - 3, 1); });
    vignette(3);
  };

  S.cu_tape = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 2.4 + (y / H) * 0.6; });
    rect(18, 26, 124, 70, 2); frame(18, 26, 124, 70, 6);
    disc(40, 60, 16, 1); ring(40, 60, 16, 5); disc(40, 60, 4, 4); disc(120, 60, 16, 1); ring(120, 60, 16, 5); disc(120, 60, 4, 4);
    rect(62, 44, 36, 26, 1); frame(62, 44, 36, 26, 5);
    var a = s.playing ? t / 200 : 0;
    for (var sp = 0; sp < 3; sp++) { var aa = a + sp * 2.09; line(72, 57, 72 + Math.round(Math.cos(aa) * 5), 57 + Math.round(Math.sin(aa) * 5), 6); line(88, 57, 88 + Math.round(Math.cos(aa) * 5), 57 + Math.round(Math.sin(aa) * 5), 6); }
    rect(64, 76, 32, 9, 0); text(s.counter || '0000', 68, 77, s.counter ? 9 : 4);
    for (var b = 0; b < 5; b++) rect(28 + b * 22, 88, 16, 5, b === 1 && s.playing ? 9 : 5);
    text('REC', 24, 30, s.rec ? 9 : 4);
    vignette(3);
  };

  S.cu_tracks = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 3 + (hash(x >> 1, y >> 1) > 0.85 ? 0.6 : 0) - (hash(x, y) > 0.97 ? 1 : 0); });
    for (var k = 0; k < 2; k++) {
      var x0 = 40 + k * 60;
      shadeRect(x0, 0, 22, H, function (x, y) { return 1.8 + ((y % 8) < 3 ? -0.6 : 0); });
      for (var y = 2; y < H; y += 12) { line(x0, y, x0 + 21, y + 4, 7); line(x0 + 21, y, x0, y + 4, 7); }
    }
    vignette(3);
  };

  S.cu_note4 = function (t, s) {
    shadeRect(0, 0, W, H, function () { return 2.2; });
    shadeRect(30, 10, 100, 100, function (x, y) { return 8.4 + (hash(x, y) > 0.95 ? -0.7 : 0) + ((y - 10) % 9 === 0 ? -1.2 : 0); });
    vline(40, 10, 109, 5);
    for (var ln = 0; ln < 5; ln++) for (var xx = 46; xx < 46 + 60 + (ln * 13) % 20; xx += 2) if (hash(xx, ln + 7) > 0.25) pset(xx, 24 + ln * 9, 2);
    text('1.22', 46, 14, 3);
    if (s.torn) for (var ty = 10; ty < 110; ty += 2) pset(129 + (ty % 4 ? 0 : -1), ty, 2);
    vignette(3);
  };

  // the floor by the captain's stove: the corner it happened on, a chair on its side, two lines where heels were dragged
  S.cu_hutfloor = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 3.4 + (hash(x >> 1, y >> 1) > 0.9 ? 0.4 : 0) + (y % 14 === 0 ? -1.4 : 0); });
    rect(100, 0, 60, 46, 1); frame(100, -1, 60, 47, 4); rect(116, 8, 30, 20, 9); for (var b = 0; b < 5; b++) vline(119 + b * 6, 8, 27, 1); lamp(131, 18, 40, 1.4);
    disc(102, 45, 3, P); pset(100, 49, P); ellipse(106, 56, 7, 3, PD); ellipse(105, 56, 4, 1, P);
    rect(20, 18, 8, 38, 6); vline(20, 18, 55, 8); rect(28, 22, 34, 4, 5); rect(28, 48, 34, 4, 5); rect(30, 28, 16, 18, 7); frame(30, 28, 16, 18, 4);
    for (var x = 14; x < 100; x++) { var y = 98 - Math.round((x - 14) * 0.32 + Math.sin(x / 9) * 1.2); pset(x, y, 7); pset(x, y + 1, 5); pset(x, y - 9, 7); pset(x, y - 8, 5); }
    vignette(3);
  };
  // the driver's log
  S.cu_log = function (t, s) {
    shadeRect(0, 0, W, H, function () { return 2; });
    shadeRect(22, 10, 116, 100, function (x, y) { return 8.6 + (hash(x, y) > 0.96 ? -0.7 : 0); }); rect(66, 6, 28, 8, 5); rect(72, 3, 16, 5, 6);
    for (var r = 0; r < 6; r++) { hline(28, 131, 24 + r * 14, 5); if (r < 4) { text('1.' + ['1', '8', '15', '22'][r], 26, 28 + r * 14, 3); for (var i = 0; i < 34; i += 2) if (hash(i, r + 40) > 0.3) pset(92 + i, 31 + r * 14, 4); } }
    vline(54, 24, 94, 5); vline(86, 24, 94, 5); ['24:20', '24:20', '24:20', '24:20'].forEach(function (q, r) { text(q, 58, 28 + r * 14, 1); });
    vignette(3);
  };
  // beside the till: the paper roll, and a stack of slips with the corner of a frame under it
  S.cu_register = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 3.6 - y / 90 + (hash(x >> 2, y) > 0.92 ? 0.3 : 0); });
    rect(8, 40, 74, 66, 1); frame(8, 40, 74, 66, 5); for (var k = 0; k < 12; k++) rect(16 + (k % 4) * 15, 70 + Math.floor(k / 4) * 11, 10, 7, 6);
    shadeRect(24, 8, 42, 54, function () { return 9; }); hline(20, 69, 62, 6); text('23:41', 32, 14, 3); text('25:12', 32, 46, 1); hline(30, 60, 26, 7); hline(30, 60, 33, 7); hline(30, 60, 40, 7);
    poly([[92, 74], [136, 64], [144, 92], [100, 102]], 5); poly([[95, 76], [134, 67], [141, 90], [102, 99]], 2);
    for (var q = 0; q < 4; q++) poly([[86 + q, 56 + q * 3], [124 + q, 54 + q * 3], [126 + q, 80 + q * 3], [88 + q, 82 + q * 3]], 9 - (q % 2) * 2); for (var l = 0; l < 4; l++) hline(94, 118, 68 + l * 4, 5);
    vignette(3);
  };
  // the photograph: a fishing boat, two men with their arms round each other's shoulders
  S.cu_photo4 = function (t, s) {
    shadeRect(0, 0, W, H, function () { return 2; }); rect(16, 10, 128, 100, 5); frame(16, 10, 128, 100, 7);
    shadeRect(22, 16, 116, 88, function (x, y) { return y < 62 ? 7.4 - (y - 16) / 40 : 5 + Math.sin(x / 5 + y) * 0.4; });
    poly([[28, 58], [132, 52], [122, 78], [40, 78]], 9); poly([[32, 66], [128, 62], [122, 78], [40, 78]], 2); rect(70, 34, 32, 22, 8); for (var w = 0; w < 3; w++) rect(74 + w * 9, 39, 6, 6, 2); vline(86, 20, 34, 3); text('NO.3', 44, 67, 9);
    rect(22, 88, 116, 16, 4); [[92, 1], [114, 3]].forEach(function (m) { disc(m[0], 68, 6, 8); poly([[m[0] - 9, 76], [m[0] + 9, 76], [m[0] + 11, 103], [m[0] - 11, 103]], m[1]); hline(m[0] - 6, m[0] + 6, 63, m[1]); rect(m[0] - 5, 60, 11, 3, m[1]); hline(m[0] - 2, m[0] + 2, 71, 3); }); rect(96, 77, 16, 4, 2);
    vignette(3);
  };
  // the wheel of Iseki's van
  S.cu_vanwheel = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return y > 88 ? 7 + (hash(x >> 1, y >> 1) > 0.8 ? 0.6 : 0) : 3; });
    rect(0, 0, W, 16, 4); disc(78, 56, 48, 0); disc(78, 56, 44, 1); disc(78, 56, 26, 5); disc(78, 56, 22, 4); for (var h = 0; h < 5; h++) disc(78 + Math.round(Math.cos(h * 1.257) * 13), 56 + Math.round(Math.sin(h * 1.257) * 13), 2, 1); disc(78, 56, 5, 7);
    for (var a = 0; a < 18; a++) { var c = Math.cos(a * 0.349), d = Math.sin(a * 0.349); line(78 + Math.round(c * 29), 56 + Math.round(d * 29), 78 + Math.round(c * 47), 56 + Math.round(d * 47), 8); line(79 + Math.round(c * 29), 56 + Math.round(d * 29), 79 + Math.round(c * 47), 56 + Math.round(d * 47), 5); }
    ring(78, 56, 30, 7); for (var g = 0; g < 90; g++) { var an = 0.7 + hash(g, 61) * 1.75, ra = 32 + hash(g, 62) * 13; pset(78 + Math.round(Math.cos(an) * ra), 56 + Math.round(Math.sin(an) * ra), 9); }
    [[60, 92], [86, 96], [100, 84]].forEach(function (q) { poly([[q[0] - 3, q[1]], [q[0], q[1] - 3], [q[0] + 3, q[1]]], 10); pset(q[0], q[1] - 1, 5); });
    vignette(3);
  };
  // the shed behind the drive-in: everything is white but its roof
  S.cu_shed = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return y < 74 ? 1 + y / 90 : 6.6 + (hash(x >> 1, y >> 1) > 0.86 ? 0.5 : 0) - (y - 74) / 60; });
    rect(134, 34, 26, 46, 3); poly([[126, 34], [160, 14], [160, 34]], 9); poly([[126, 36], [160, 32], [160, 38], [130, 38]], 8);
    rect(38, 42, 84, 50, 3); for (var b = 0; b < 84; b += 7) vline(38 + b, 42, 91, 2);
    poly([[30, 42], [42, 16], [118, 16], [130, 42]], 1); for (var c = 0; c < 11; c++) line(45 + c * 7, 17, 34 + c * 9, 41, 3); hline(42, 118, 16, 4); for (var g = 0; g < 9; g++) { var gx = 40 + g * 10; pset(gx, 22 + (g * 5) % 14, 8); vline(gx, 42, 44 + Math.floor((t / 260 + g * 3) % 8), 7); }
    rect(62, 50, 36, 42, 2); frame(62, 50, 36, 42, 5); hline(62, 97, 70, 5); rect(76, 70, 10, 9, 8); ring(81, 68, 4, 8); pset(81, 74, 0);
    for (var w = 0; w < 160; w++) if (w < 36 || w > 124) vline(w, 88 - Math.round(3 * Math.abs(Math.sin(w / 13))), 92, 9);
    snowfall(t, 60); vignette(3);
  };
  // inside it
  S.shed4 = function (t, s) {
    shadeRect(0, 0, W, 74, function (x, y) { return 1.9 + ((x % 11) === 0 ? -0.6 : 0); }); shadeRect(0, 74, W, 46, function (x, y) { return 2.8 - (y - 74) / 46 * 1.2; });
    for (var c = 0; c < 4; c++) { rect(4 + (c % 2) * 18, 40 + Math.floor(c / 2) * 18, 17, 17, 3); frame(4 + (c % 2) * 18, 40 + Math.floor(c / 2) * 18, 17, 17, 4); }
    rect(122, 52, 22, 32, 2); frame(122, 52, 22, 32, 5); rect(126, 62, 14, 12, 9); vline(130, 62, 73, 5); vline(135, 62, 73, 5); lamp(133, 68, 58, 2.0);
    if (s.lying) {
      ellipse(48, 86, 13, 6, 6); disc(50, 80, 8, 8); hline(43, 57, 76, 10); hline(43, 57, 77, 10); hline(43, 57, 75, 9); pset(56, 74, P); hline(46, 49, 81, 2); hline(52, 55, 81, 2); hline(48, 54, 85, 3); hline(47, 54, 86, 9); hline(48, 53, 87, 9);
      poly([[56, 84], [72, 76 - Math.round(Math.sin(t / 900))], [110, 80], [116, 98], [54, 98]], 5); poly([[60, 88], [76, 82], [108, 84], [112, 96], [58, 96]], 6); for (var f = 0; f < 5; f++) line(66 + f * 10, 83, 64 + f * 10, 97, 4);
    }
    vignette(4);
  };

  // ==================================================================== EPISODE 5 — the archive, 1996
  S.archive = function (t, s) {
    shadeRect(0, 0, W, 78, function (x, y) { return 2.2 - y / 220 + (hash(x >> 2, y >> 2) > 0.92 ? 0.2 : 0); });
    // shelves of tape boxes
    for (var sh = 0; sh < 3; sh++) {
      var y0 = 8 + sh * 22; hline(4, 100, y0 + 18, 5);
      for (var b = 0; b < 12; b++) { var bx = 6 + b * 8; if (s.gap && sh === 1 && b === 6) { rect(bx, y0 + 4, 6, 14, 0); continue; } rect(bx, y0 + 4, 6, 14, 3 + ((b * 3 + sh) % 4)); hline(bx + 1, bx + 4, y0 + 7, 8); }
    }
    // reel-to-reel machine
    rect(110, 14, 44, 40, 2); frame(110, 14, 44, 40, 5); disc(122, 28, 8, 1); ring(122, 28, 8, 4); disc(142, 28, 8, 1); ring(142, 28, 8, 4);
    if (!s.reelGone) { ring(122, 28, 6, 6); ring(142, 28, 6, 6); }
    rect(116, 44, 32, 6, 1);
    // floor
    shadeRect(0, 78, W, 42, function (x, y) { return 3 - (y - 78) / 42 * 1.4; }); hline(0, W - 1, 78, 6);
    if (s.prints) for (var p = 0; p < 4; p++) { rect(30 + p * 16, 100 - (p % 2) * 6, 5, 3, 4); pset(31 + p * 16, 99 - (p % 2) * 6, 6); }
    if (s.kogaUp) person('koga', 58, 46);
    if (s.koga) {
      poly([[60, 96], [92, 92], [96, 100], [64, 104]], 1); disc(94, 94, 4, 1); hline(62, 90, 95, 3);
      ellipse(104, 99, 8, 3, PD); ellipse(103, 99, 5, 2, P);
    }
    if (s.emptyBox) { rect(40, 86, 14, 10, 7); frame(40, 86, 14, 10, 4); }
    lamp(80, 4, 44, 1.0);
    vignette(4);
  };

  S.sea1996 = function (t, s) {
    shadeRect(0, 0, W, 60, function (x, y) { return 1.0 + y / 60 * 1.6; });
    shadeRect(0, 60, W, 60, function (x, y) { return 1.8 - (y - 60) / 60 * 0.8; });
    // bioluminescence: tiny white sparks in the waves
    for (var i = 0; i < 90; i++) { var sx = Math.floor(hash(i, 51) * W), sy = 62 + Math.floor(hash(i, 52) * 56); if (Math.sin(t / 300 + i * 1.7) > 0.3) pset(sx, sy, hash(i, 53) > 0.6 ? 10 : 7); }
    // the boat in silhouette
    poly([[30, 70], [112, 70], [104, 84], [38, 84]], 0); hline(30, 112, 70, 4); rect(70, 52, 22, 18, 0); frame(70, 52, 22, 18, 3); vline(56, 30, 70, 3); rect(74, 56, 8, 5, s.cabinLit === false ? 1 : 8);
    if (s.cabinLit !== false) lamp(78, 58, 16, 1.4);
    if (s.drums) for (var k = 0; k < 3; k++) { rect(40 + k * 8, 62, 6, 8, 2); hline(40 + k * 8, 45 + k * 8, 64, 4); }
    if (s.figure) { rect(98, 58, 3, 12, 0); disc(99, 56, 2, 0); pset(97, 60, 6); }
    // lighthouse far away
    vline(150, 40, 60, 4); pset(150, 39, 9);
    vignette(5);
  };

  // the iron door of the archive, bolted from outside
  S.cu_irondoor = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 2.2 + (hash(x >> 2, y >> 2) > 0.9 ? 0.3 : 0); });
    rect(36, 4, 88, 116, 1); shadeRect(40, 8, 80, 112, function (x, y) { return 4.4 - (y - 8) / 60 + (hash(x, y) > 0.96 ? -0.8 : 0); }); frame(40, 8, 80, 113, 2);
    for (var r = 0; r < 7; r++) { pset(44, 14 + r * 16, 8); pset(115, 14 + r * 16, 8); } hline(40, 119, 44, 2); hline(40, 119, 88, 2);
    rect(54, 20, 52, 12, 7); text('ARCHIVE', 59, 23, 1);
    var bx = s.bolted ? 0 : -24; rect(100, 58, 8, 16, 2); rect(122, 58, 10, 16, 2); frame(100, 58, 8, 16, 6); frame(122, 58, 10, 16, 6); rect(78 + bx, 62, 50, 7, 7); hline(78 + bx, 127 + bx, 62, 9); rect(76 + bx, 60, 5, 13, 8);
    vignette(4);
  };
  // what was left in the dust of its floor
  S.cu_prints = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 4.6 + (hash(x, y) > 0.6 ? 0.5 : 0) - (hash(x >> 2, y >> 2) > 0.85 ? 0.5 : 0); });
    [[46, 46], [104, 74]].forEach(function (q, k) { var x = q[0], y = q[1]; ellipse(x, y - 14, 11, 19, 2); rect(x - 7, y - 2, 14, 12, 2); ellipse(x, y + 20, 9, 10, 2); ellipse(x, y - 14, 8, 15, 3); ellipse(x, y + 20, 6, 7, 3); rect(x - 9, y + 7, 18, 3, 5); if (k) for (var g = 0; g < 46; g++) pset(x - 9 + Math.floor(hash(g, 71) * 19), y + 12 + Math.floor(hash(g, 72) * 18), g % 3 ? PD : 1); });
    vignette(3);
  };
  // Chikage's envelope: the bottom flap sits a little too thick
  S.cu_envelope = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 2.2 + (y % 12 === 0 ? -0.6 : 0); });
    shadeRect(28, 12, 104, 92, function (x, y) { return 7.6 + (hash(x, y) > 0.95 ? -0.6 : 0); }); frame(28, 12, 104, 92, 4);
    for (var l = 0; l < 3; l++) for (var i = 0; i < 64 - l * 14; i += 2) if (hash(i, l + 55) > 0.25) { pset(48 + i, 30 + l * 10, 2); pset(48 + i, 31 + l * 10, 2); }
    poly([[28, 104], [40, 80], [120, 80], [132, 104]], 8); line(28, 104, 40, 80, 5); line(120, 80, 132, 104, 5); hline(40, 120, 80, 5); hline(42, 118, 82, 9); hline(34, 126, 98, 6); hline(33, 127, 99, 9);
    vignette(3);
  };
  S.cu_bell = function (t, s) {
    shadeRect(0, 0, W, H, function (x, y) { return 2.8 + (hash(x >> 3, y >> 3) > 0.6 ? 0.2 : 0); });
    rect(70, 4, 20, 20, 4); vline(80, 4, 30, 5);
    poly([[62, 66], [66, 34], [80, 28], [94, 34], [98, 66]], 7); hline(60, 100, 66, 8);
    for (var y = 40; y < 64; y += 6) pset(70, y, 9);
    if (s.cloth) { poly([[72, 66], [76, 50], [86, 50], [90, 70], [82, 78], [74, 74]], 9); line(80, 52, 78, 74, 7); line(85, 52, 86, 74, 7); hline(75, 88, 62, 8); }
    else disc(80, 66, 4, 5);
    vignette(3);
  };

  S.cu_clipping = function (t, s) {
    shadeRect(0, 0, W, H, function () { return 2.2; });
    shadeRect(22, 10, 116, 100, function (x, y) { return 7.6 + (hash(x, y) > 0.9 ? -0.8 : 0); });
    text('1996.10.13', 30, 16, 2); hline(28, 132, 25, 3);
    for (var c = 0; c < 4; c++) for (var ln = 0; ln < 10; ln++) for (var yy = 30 + ln * 7, xx = 120 - c * 24; xx > 104 - c * 24; xx -= 2) if (hash(xx + c, ln) > 0.3) pset(xx, yy, 3);
    rect(30, 88, 40, 12, 9); text(s.first ? '22:10' : '22:40', 34, 91, s.first ? 1 : 3);
    if (s.first) { line(28, 86, 72, 102, 4); }
    vignette(3);
  };

  S.cu_kogamemo = function (t, s) {
    shadeRect(0, 0, W, H, function () { return 2.4; });
    shadeRect(26, 8, 108, 104, function (x, y) { return 8.2 + ((y - 8) % 10 === 0 ? -1.1 : 0); });
    text('96.10.12', 34, 13, 2);
    text('22:10', 34, 32, 1); for (var x = 70; x < 120; x += 2) pset(x, 35, 3);
    text('22:15', 34, 52, 1); for (var x2 = 70; x2 < 126; x2 += 2) pset(x2, 55, 3);
    text('22:35', 34, 64, 1); for (var x3 = 70; x3 < 110; x3 += 2) pset(x3, 67, 3);
    text('22:40', 34, 84, 1); for (var x4 = 70; x4 < 116; x4 += 2) pset(x4, 87, 3);
    vignette(3);
  };

  S.black = function () { rect(0, 0, W, H, 0); };
  S.fogscape = function (t, s) {
    skyAndSea(t, 70, {});
    lighthouse(80, 92, 40, t, s.lit !== false);
    poly([[40, 120], [56, 94], [104, 92], [124, 120]], 0);
    if (s.lit !== false) beam(80, 36, t, 170, 0.9);
    fog(t, 50, 110, 2.2);
    vignette(4);
  };

  // =========================================================================
  function render(id, t, state) {
    var f = S[id] || S.black;
    buf.fill(0);   // never let the previous picture show through
    f(t || 0, state || {});
    if (state && state.static) {
      for (var i = 0; i < 900 * state.static; i++) { var x = Math.floor(Math.random() * W), y = Math.floor(Math.random() * H); pset(x, y, Math.random() > 0.5 ? 9 : 1); }
      for (var l = 0; l < 3 * state.static; l++) { var yy = Math.floor(Math.random() * H); for (var xx = 0; xx < W; xx++) if (Math.random() > 0.4) pset(xx, yy, pget(xx, yy) > 5 ? 2 : 8); }
    }
    if (state && state.purpleFlash) light(0, 0, W, H, function () { return 0; });
    return buf;
  }
  function blit(ctx, img) {
    var d = img.data;
    for (var i = 0; i < W * H; i++) { var c = RGB[buf[i]]; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; }
    ctx.putImageData(img, 0, 0);
  }
  // draw a portrait into a 32x32 RGBA ImageData
  function portraitTo(ctx, key, opts) {
    opts = opts || {};
    var rows = root.PORTRAITS && root.PORTRAITS[key]; var img = ctx.createImageData(32, 32), d = img.data;
    var map = '0123456789apqr';
    for (var y = 0; y < 32; y++) for (var x = 0; x < 32; x++) {
      var ch = rows ? rows[y].charAt(x) : '.', k = (y * 32 + x) * 4;
      if (ch === '.') { d[k + 3] = 0; continue; }
      var ci = map.indexOf(ch); if (opts.dim && ci <= 10) ci = Math.max(0, ci - opts.dim);
      if (opts.sil && ci <= 10) ci = 1;
      var c = RGB[ci]; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
    }
    ctx.clearRect(0, 0, 32, 32); ctx.putImageData(img, 0, 0);
  }

  var API = { W: W, H: H, PAL: PAL, RGB: RGB, render: render, blit: blit, buf: buf, portraitTo: portraitTo, scenes: S };
  root.ART = API;
  if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
