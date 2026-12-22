/* Midnight Call — tiny WebAudio sound kit. No audio files. */
(function (root) {
  'use strict';
  var ctx = null, master = null, amb = null, music = null, on = true;
  function init() {
    if (ctx) { if (ctx.state !== 'running') { try { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { } } return; }   // iOS also uses 'interrupted'
    var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? 0.8 : 0; master.connect(ctx.destination);
  }
  function noiseBuf(sec) {
    var b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0), last = 0;
    for (var i = 0; i < d.length; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    return b;
  }
  function whiteBuf(sec) {
    var b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b;
  }
  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ctx) return; when = when || 0;
    var o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + when;
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol || 0.05, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function burst(dur, vol, filt, freq, when) {
    if (!ctx) return; when = when || 0;
    var s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), t0 = ctx.currentTime + when;
    s.buffer = whiteBuf(dur + 0.05); f.type = filt || 'bandpass'; f.frequency.value = freq || 1500; f.Q.value = 0.7;
    g.gain.setValueAtTime(vol || 0.1, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + 0.05);
  }
  function drone(freqs, dur, vol, when) {
    if (!ctx) return; when = when || 0;
    var t0 = ctx.currentTime + when, g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.25);
    g.gain.setValueAtTime(vol, t0 + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    lfo.frequency.value = 5.5; lg.gain.value = vol * 0.6; lfo.connect(lg); lg.connect(g.gain);
    freqs.forEach(function (f, i) {
      var o = ctx.createOscillator(); o.type = i ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f, t0); o.frequency.linearRampToValueAtTime(f * 0.94, t0 + dur);
      o.connect(g); o.start(t0); o.stop(t0 + dur + 0.05);
    });
    g.connect(master); lfo.start(t0); lfo.stop(t0 + dur + 0.05);
  }
  var SFX = {
    blip: function () { tone(820 + Math.random() * 60, 0.03, 'square', 0.018); },
    ring: function () { for (var i = 0; i < 3; i++) { for (var k = 0; k < 8; k++) tone(k % 2 ? 480 : 420, 0.05, 'square', 0.035, i * 0.9 + k * 0.05); } },
    hangup: function () { for (var i = 0; i < 3; i++) tone(480, 0.25, 'square', 0.03, i * 0.4); },
    eerie: function () { drone([110, 116.5, 164.8], 1.8, 0.07); for (var i = 0; i < 4; i++) burst(0.07 + Math.random() * 0.08, 0.05, 'bandpass', 1800 + Math.random() * 1500, i * 0.28 + Math.random() * 0.1); },
    eerie2: function () { drone([73.4, 77.8, 155.6], 2.2, 0.08); burst(0.5, 0.06, 'bandpass', 2600, 0.05); },
    static: function () { burst(0.45, 0.12, 'bandpass', 2400); },
    thud: function () { tone(140, 0.45, 'sine', 0.35, 0, 38); burst(0.15, 0.08, 'lowpass', 300); },
    clue: function () { tone(660, 0.14, 'triangle', 0.08); tone(990, 0.3, 'triangle', 0.07, 0.11); },
    wrong: function () { tone(110, 0.35, 'sawtooth', 0.07); burst(0.4, 0.1, 'bandpass', 1800); },
    right: function () { tone(523, 0.12, 'triangle', 0.08); tone(659, 0.12, 'triangle', 0.08, 0.1); tone(784, 0.35, 'triangle', 0.08, 0.2); },
    heart: function () { tone(70, 0.18, 'sine', 0.4, 0, 40); tone(65, 0.2, 'sine', 0.3, 0.22, 38); },
    jiho: function () { tone(440, 0.12, 'sine', 0.12); tone(440, 0.12, 'sine', 0.12, 1); tone(440, 0.12, 'sine', 0.12, 2); tone(880, 1.4, 'sine', 0.12, 3); },
    horn: function () { tone(98, 1.6, 'sawtooth', 0.05); tone(97, 1.6, 'triangle', 0.08); },
    // the cracked foghorn of the cold-storage warehouse: one short, rasping blast
    crackhorn: function () { tone(104, 0.42, 'sawtooth', 0.09, 0, 92); tone(147, 0.42, 'square', 0.03, 0, 131); burst(0.4, 0.06, 'bandpass', 900); },
    crash: function () { burst(0.5, 0.14, 'bandpass', 2600); tone(190, 0.4, 'sawtooth', 0.06, 0, 60); burst(0.25, 0.08, 'highpass', 4200, 0.09); },
    shutter: function () { for (var i = 0; i < 9; i++) burst(0.07, 0.05, 'bandpass', 1100 + (i % 2) * 300, i * 0.09); },
    knock: function () { tone(210, 0.09, 'triangle', 0.16, 0, 120); tone(210, 0.09, 'triangle', 0.16, 0.24, 120); },
    advance: function () { tone(1500, 0.035, 'triangle', 0.05, 0, 900); burst(0.03, 0.035, 'highpass', 3500); },
    skip: function () { tone(1100, 0.02, 'triangle', 0.025); },
    foot: function () { burst(0.05, 0.05, 'lowpass', 700); },
    step: function () { tone(1200 + Math.random() * 300, 0.08, 'triangle', 0.04); burst(0.06, 0.05, 'highpass', 3000); },
    bell: function () { tone(1568, 0.8, 'sine', 0.06); tone(2093, 0.6, 'sine', 0.03, 0.02); },
    door: function () { burst(0.3, 0.07, 'lowpass', 500); tone(90, 0.2, 'sine', 0.1); },
    onair: function () { tone(1000, 0.08, 'sine', 0.06); tone(1000, 0.08, 'sine', 0.06, 0.15); },
    page: function () { burst(0.12, 0.05, 'highpass', 4000); },
    scream: function () { tone(900, 0.7, 'sawtooth', 0.04, 0, 1300); burst(0.5, 0.05, 'bandpass', 2000); }
  };
  // stop every sound while the page is in the background, and bring it back afterwards
  if (root.document) root.document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    try { var pr = root.document.hidden ? ctx.suspend() : ctx.resume(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { }
  });
  function play(name) { if (!ctx || !on || root.SND.hush) return; try { SFX[name] && SFX[name](); } catch (e) { } }

  // waves: slowly breathing brown noise. 'out' = loud surf (outdoors), 'in' = faint through the walls
  var waveLevel = 'in';
  function ambient(start) {
    if (!ctx) return;
    if (!start) { if (amb) { amb.g.gain.setTargetAtTime(0, ctx.currentTime, 0.6); var a = amb; setTimeout(function () { try { a.s.stop(); } catch (e) { } }, 3000); amb = null; } return; }
    if (amb) return;
    var s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    s.buffer = noiseBuf(4); s.loop = true; f.type = 'lowpass'; f.frequency.value = 600;
    lfo.frequency.value = 0.11; lg.gain.value = 0.05; lfo.connect(lg); lg.connect(g.gain);
    g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(master); s.start(); lfo.start();
    amb = { s: s, g: g, f: f, lg: lg };
    waves(waveLevel);
  }
  function waves(level) {
    waveLevel = level;
    if (!amb) return;
    var out = level === 'out', t = ctx.currentTime;
    amb.g.gain.setTargetAtTime(out ? 0.16 : 0.035, t, 0.8);
    amb.lg.gain.setTargetAtTime(out ? 0.13 : 0.02, t, 0.8);
    amb.f.frequency.setTargetAtTime(out ? 900 : 380, t, 0.8);
  }

  // a muffled 12-bar blues heard through the booth monitors
  function song(start, kind) {
    if (!ctx) return;
    if (!start) { if (music) { clearInterval(music.iv); music.g.gain.setTargetAtTime(0, ctx.currentTime, 0.3); music = null; } return; }
    kind = kind || 'blues';
    if (music) { if (music.kind === kind) return; song(false); }
    var g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
    g.gain.value = 0.5; f.connect(g); g.connect(master);
    var root12 = [0, 0, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7], base = 110 * Math.pow(2, -2 / 12); // A-flat-ish
    var walk = [0, 4, 7, 9, 10, 9, 7, 4], step = 0, beat = 0.32;
    function n(semi, dur, type, vol, when) {
      var o = ctx.createOscillator(), gg = ctx.createGain(), t0 = ctx.currentTime + when;
      o.type = type; o.frequency.value = base * Math.pow(2, semi / 12);
      gg.gain.setValueAtTime(0, t0); gg.gain.linearRampToValueAtTime(vol, t0 + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(gg); gg.connect(f); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    function bar() {
      if (!on) { step += 8; return; }
      var r = root12[Math.floor(step / 8) % 12];
      for (var i = 0; i < 8; i++) {
        var sw = i % 2 ? beat * 0.4 : 0;
        n(r + walk[i] - 12, beat * 0.9, 'triangle', 0.09, i * beat + sw);
        if (i % 2 === 1) { n(r + 12 + 4, beat * 0.5, 'square', 0.012, i * beat + sw); n(r + 12 + 10, beat * 0.5, 'square', 0.01, i * beat + sw); }
      }
      // a lazy lead line now and then
      if (Math.random() > 0.45) { var ph = [3, 5, 7, 10, 12, 10, 7]; for (var k = 0; k < 3; k++) n(r + 12 + ph[Math.floor(Math.random() * ph.length)], beat * 1.3, 'square', 0.016, k * beat * 2 + 0.05); }
      step += 8;
    }
    // a slow waltz in A minor, like an old record: bass on one, soft chords on two and three, a music-box tune on top
    var WB = 0.44, wbar = 0;
    var WCH = [[0, [12, 15, 19]], [0, [12, 15, 19]], [5, [12, 17, 20]], [5, [12, 17, 20]], [7, [11, 14, 19]], [7, [11, 14, 17]], [0, [12, 15, 19]], [0, [12, 15, 19]],
      [8, [12, 15, 20]], [8, [12, 15, 20]], [3, [10, 15, 19]], [3, [10, 15, 19]], [5, [12, 17, 20]], [7, [11, 14, 17]], [0, [12, 15, 19]], [0, [12, 15, 19]]];
    var WMEL = [[24, 0, 27], [31, null, 27], [29, 0, 32], [29, null, null], [26, 0, 29], [31, null, 29], [27, 0, null], [24, null, null],
      [32, 0, 31], [27, null, 24], [27, 0, 31], [34, null, 31], [32, 0, 29], [31, 29, 26], [24, 0, null], [null, null, null]];
    function wn(semi, dur, type, vol, when) { n(semi + 1, dur, type, vol, when); }
    function waltzBar() {
      var i = wbar % 16; wbar++;
      if (!on) return;
      var c = WCH[i], m = WMEL[i];
      wn(c[0] - 12, WB * 1.6, 'triangle', 0.1, 0);
      [1, 2].forEach(function (k) { c[1].forEach(function (x) { wn(x, WB * 0.8, 'triangle', 0.022, k * WB); }); });
      m.forEach(function (x, k) { if (x) wn(x, WB * (m[k + 1] === 0 ? 2.2 : 1.4), 'sine', 0.05, k * WB); });
    }
    var iv, tick = kind === 'waltz' ? waltzBar : bar;
    tick(); iv = setInterval(tick, (kind === 'waltz' ? WB * 3 : beat * 8) * 1000);
    music = { g: g, iv: iv, kind: kind };
  }
  function setOn(v) { on = v; if (master) master.gain.setTargetAtTime(v ? 0.8 : 0, ctx.currentTime, 0.05); }
  root.SND = { init: init, play: play, ambient: ambient, waves: waves, song: song, setOn: setOn, isOn: function () { return on; } };
})(window);
