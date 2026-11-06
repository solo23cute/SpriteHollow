/* In-app music and weather beds, synthesized with WebAudio so no audio files
   ship with the app. Music follows the sound setting; weather beds follow the
   sky in the Hollow. */

const Music = {
  timer: null,
  step: 0,
  /* A slow four-chord loop: the Hollow's background hum. */
  chords: [
    [261.63, 329.63, 392.0],
    [220.0, 261.63, 329.63],
    [174.61, 220.0, 261.63],
    [196.0, 246.94, 293.66],
  ],
  enabled() {
    return typeof state === 'undefined' || !state.theme || state.theme.sound !== false;
  },
  start() {
    if (this.timer || !this.enabled()) return;
    if (typeof Sfx === 'undefined' || typeof Sfx.tone !== 'function') return;
    Sfx.init();
    if (!Sfx.ctx) return;
    const play = () => {
      if (!this.enabled()) return this.stop();
      const chord = this.chords[this.step++ % this.chords.length];
      chord.forEach((freq, i) => Sfx.tone(freq, 1.7, 'sine', 0.011, i * 0.07));
      Sfx.tone(chord[2] * 2, 1.1, 'triangle', 0.007, 0.55);
      Sfx.tone(chord[0] / 2, 1.9, 'sine', 0.009, 0.2);
    };
    play();
    this.timer = setInterval(play, 4400);
  },
  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  },
};

const WeatherSound = {
  key: null,
  nodes: null,
  enabled() {
    return typeof state === 'undefined' || !state.theme || state.theme.sound !== false;
  },
  /* Rain is filtered noise; breeze is a slow swept band; storm adds a low rumble. */
  build(key) {
    const ctx = Sfx.ctx;
    const seconds = 2;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = key === 'breeze' || key === 'fog' ? 'bandpass' : 'highpass';
    filter.frequency.value = key === 'fog' ? 420 : key === 'breeze' ? 900 : 1800;
    filter.Q.value = key === 'breeze' ? 0.9 : 0.4;
    const gain = ctx.createGain();
    const level = key === 'storm' ? 0.05 : key === 'rain' ? 0.032 : key === 'snow' || key === 'frost' ? 0.012 : 0.016;
    gain.gain.value = level;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
    return { src, gain };
  },
  set(key) {
    if (key === this.key) return;
    this.stop();
    this.key = key || null;
    if (!this.key || !this.enabled()) return;
    if (!['rain', 'storm', 'breeze', 'fog', 'snow', 'frost'].includes(this.key)) return;
    if (typeof Sfx === 'undefined' || typeof Sfx.tone !== 'function') return;
    Sfx.init();
    if (!Sfx.ctx) return;
    try {
      this.nodes = this.build(this.key);
      if (this.key === 'storm') this.rumble = Sfx.tone(58, 2.4, 'sine', 0.02);
    } catch { this.nodes = null; }
  },
  stop() {
    if (this.nodes) {
      try { this.nodes.src.stop(); } catch { /* already stopped */ }
      try { this.nodes.gain.disconnect(); } catch { /* already gone */ }
    }
    this.nodes = null;
    this.key = null;
  },
};
