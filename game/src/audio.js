'use strict';
/* Starlight Chart — every sound is a tiny synthesised blip (WebAudio, no files).
   The context is created on the first user gesture; before that every call is a
   silent no-op, so the game never crashes on a silent machine. */

var AudioSys = {
  ctx: null,
  muted: false,
  ensure: function () {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    } catch (err) { this.ctx = null; }
  },
  tone: function (freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      var t = this.ctx.currentTime;
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      gain.gain.setValueAtTime(vol || 0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch (err) { /* silent */ }
  },
  ping: function () { this.tone(880, 0.3, 'sine', 0.10, 1560); },
  surveyStart: function () { this.tone(520, 0.18, 'triangle', 0.10, 700); },
  discovery: function () {
    var self = this;
    this.tone(660, 0.22, 'sine', 0.12);
    setTimeout(function () { self.tone(990, 0.35, 'sine', 0.12); }, 140);
  },
  dock: function () { this.tone(180, 0.25, 'triangle', 0.14, 120); },
  tug: function () { this.tone(620, 0.5, 'sawtooth', 0.05, 240); },
  end: function (won) {
    var self = this;
    var notes = won ? [523, 659, 784, 1046] : [392, 330, 262];
    notes.forEach(function (n, i) {
      setTimeout(function () { self.tone(n, 0.3, 'sine', 0.12); }, i * 170);
    });
  }
};
