// Every sound is synthesised with WebAudio on the spot (no sound files): a shear snip, a padded
// thud, the block's bright pin-ping, a double snip for a hem, and a falling chord for the KO.
// Sound wakes on the first key or click (browsers require a gesture); M or the speaker icon mutes.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx === null) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, endFreq, dur, type, gain, delay = 0) {
    const c = ensure();
    if (c === null || muted) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, filterFreq, gain, delay = 0) {
    const c = ensure();
    if (c === null || muted) return;
    const t = c.currentTime + delay;
    const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = filterFreq;
    const g = c.createGain();
    g.gain.value = gain;
    src.connect(filter).connect(g).connect(c.destination);
    src.start(t);
  }

  const sounds = {
    swing: () => noise(0.07, 3000, 0.12),
    hit: () => { tone(180, 60, 0.18, 'sine', 0.5); noise(0.05, 2500, 0.25); },
    block: () => { tone(1500, 1100, 0.12, 'triangle', 0.22); tone(2300, 1900, 0.08, 'sine', 0.12); },
    armor: () => { noise(0.25, 900, 0.25); tone(120, 90, 0.2, 'sawtooth', 0.12); },
    hem: () => { noise(0.04, 4000, 0.35); noise(0.04, 4000, 0.35, 0.09); tone(300, 80, 0.3, 'square', 0.15); },
    throw: () => { noise(0.18, 600, 0.3); tone(140, 45, 0.28, 'sine', 0.55, 0.08); },
    jump: () => tone(260, 520, 0.1, 'triangle', 0.12),
    ko: () => { tone(440, 110, 0.9, 'sawtooth', 0.18); tone(330, 82, 0.9, 'triangle', 0.18, 0.05); },
    round: () => { tone(660, 660, 0.12, 'square', 0.12); tone(990, 990, 0.2, 'square', 0.12, 0.12); },
  };

  return {
    unlock: ensure,
    play(name) {
      if (!muted && sounds[name]) sounds[name]();
    },
    toggle() {
      muted = !muted;
      if (!muted) ensure();
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
