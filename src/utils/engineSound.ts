/**
 * Synthesised engine sound for the intro (no audio files, no copyrighted recordings).
 * On by default, but it only ever starts from the visitor's click on the car or
 * the start button (browsers block audio before a user gesture). The toggle in
 * the intro turns it off and the choice is remembered.
 *
 * Tuned to sound like a high-revving racing engine: the firing frequency sits in
 * the 150–720 Hz range with bright harmonics, so it is audible on laptop and phone
 * speakers, plus an intake rasp, a rev-limiter stutter and a launch whoosh.
 */
const SOUND_KEY = 'pb-engine-sound';

export const soundPref = {
  get(): boolean {
    try {
      return localStorage.getItem(SOUND_KEY) !== '0';
    } catch {
      return true;
    }
  },
  set(on: boolean) {
    try {
      localStorage.setItem(SOUND_KEY, on ? '1' : '0');
    } catch {
      /* ignore */
    }
  },
};

export type Engine = {
  /** rpm: 0 (idle) → 1 (limiter). `at` is seconds from now, `ramp` the time to reach it. */
  rev: (rpm: number, at: number, ramp?: number) => void;
  stop: (at?: number) => void;
  /** Short burst of filtered noise: the launch whoosh. */
  whoosh: (at: number, dur?: number) => void;
};

const IDLE_HZ = 150;
const MAX_HZ = 720;

const noiseBuffer = (ctx: AudioContext, seconds: number) => {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
};

export type NameSfx = {
  /** A car flying past: Doppler pitch drop that peaks `at` seconds from now. */
  passBy: (at: number, pitch?: number) => void;
  /** The name reveal: deep impact plus a bright chord. */
  reveal: (at: number) => void;
  stop: () => void;
};

/** Sound for the name animation. Create it inside the click handler (user gesture). */
export function createNameSfx(): NameSfx | null {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  if (ctx.state === 'suspended') void ctx.resume();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.ratio.value = 4;
  comp.connect(ctx.destination);
  const master = ctx.createGain();
  master.gain.value = 0.7;
  master.connect(comp);
  const noise = noiseBuffer(ctx, 1);
  let stopped = false;

  return {
    passBy(at, pitch = 1) {
      if (stopped) return;
      const peak = ctx.currentTime + at;
      const t = Math.max(ctx.currentTime, peak - 0.32);
      const end = peak + 0.28;
      const pan = ctx.createStereoPanner();
      pan.pan.setValueAtTime(-0.85, t);
      pan.pan.linearRampToValueAtTime(0.6, end);
      pan.connect(master);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.55, peak);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1200, t);
      lp.frequency.linearRampToValueAtTime(4200, peak);
      lp.frequency.linearRampToValueAtTime(900, end);
      lp.connect(g).connect(pan);
      // engine tone with a Doppler drop through the peak
      [1, 2.01].forEach((m, k) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(620 * pitch * m, t);
        o.frequency.linearRampToValueAtTime(560 * pitch * m, peak - 0.02);
        o.frequency.exponentialRampToValueAtTime(330 * pitch * m, end);
        const og = ctx.createGain();
        og.gain.value = k ? 0.12 : 0.22;
        o.connect(og).connect(lp);
        o.start(t);
        o.stop(end + 0.02);
      });
      // air rush
      const n = ctx.createBufferSource();
      n.buffer = noise;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.9;
      bp.frequency.setValueAtTime(1800, t);
      bp.frequency.exponentialRampToValueAtTime(900, end);
      const ng = ctx.createGain();
      ng.gain.value = 0.5;
      n.connect(bp).connect(ng).connect(g);
      n.start(t);
      n.stop(end + 0.02);
    },
    reveal(at) {
      if (stopped) return;
      const t = ctx.currentTime + at;
      // sub thump
      const kick = ctx.createOscillator();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(140, t);
      kick.frequency.exponentialRampToValueAtTime(42, t + 0.35);
      const kg = ctx.createGain();
      kg.gain.setValueAtTime(0.0001, t);
      kg.gain.exponentialRampToValueAtTime(0.9, t + 0.01);
      kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      kick.connect(kg).connect(master);
      kick.start(t);
      kick.stop(t + 0.65);
      // bright chord that rings out
      [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = i % 2 ? 'triangle' : 'sine';
        o.frequency.value = f;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16 / (i + 1) + 0.04, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
        o.connect(g).connect(master);
        o.start(t);
        o.stop(t + 1.65);
      });
      // shimmer swell
      const n = ctx.createBufferSource();
      n.buffer = noise;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5000;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.exponentialRampToValueAtTime(0.18, t + 0.03);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      n.connect(hp).connect(ng).connect(master);
      n.start(t);
      n.stop(t + 0.95);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      window.setTimeout(() => {
        if (ctx.state !== 'closed') void ctx.close().catch(() => {});
      }, 900);
    },
  };
}

export function createEngine(): Engine | null {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  if (ctx.state === 'suspended') void ctx.resume();

  // master → compressor → speakers
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  comp.connect(ctx.destination);
  const out = ctx.createGain();
  out.gain.value = 0;
  out.connect(comp);

  // tone shaping
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 2200;
  lowpass.Q.value = 1.2;
  lowpass.connect(out);
  const body = ctx.createBiquadFilter(); // resonant "exhaust" peak that follows rpm
  body.type = 'peaking';
  body.frequency.value = 600;
  body.Q.value = 2;
  body.gain.value = 7;
  body.connect(lowpass);

  const shaper = ctx.createWaveShaper();
  const curve = new Float32Array(2048);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / curve.length) * 2 - 1;
    curve[i] = Math.tanh(x * 4.5);
  }
  shaper.curve = curve;
  shaper.oversample = '2x';
  shaper.connect(body);

  // combustion pulses: AM at half the firing frequency gives the gritty, uneven texture
  const pulse = ctx.createGain();
  pulse.gain.value = 0.7;
  pulse.connect(shaper);
  const am = ctx.createOscillator();
  am.type = 'triangle';
  am.frequency.value = IDLE_HZ / 2;
  const amDepth = ctx.createGain();
  amDepth.gain.value = 0.35;
  am.connect(amDepth).connect(pulse.gain);
  am.start();

  const harmonics = [
    { type: 'sawtooth' as OscillatorType, mult: 1, gain: 0.32, detune: 0 },
    { type: 'sawtooth' as OscillatorType, mult: 1, gain: 0.22, detune: 9 },
    { type: 'square' as OscillatorType, mult: 0.5, gain: 0.16, detune: 0 },
    { type: 'sawtooth' as OscillatorType, mult: 2, gain: 0.12, detune: -6 },
    { type: 'triangle' as OscillatorType, mult: 3, gain: 0.07, detune: 4 },
  ];
  const oscs = harmonics.map(({ type, mult, gain, detune }) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = IDLE_HZ * mult;
    o.detune.value = detune;
    const g = ctx.createGain();
    g.gain.value = gain;
    o.connect(g).connect(pulse);
    o.start();
    return { o, mult };
  });

  // intake / mechanical rasp
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer(ctx, 2);
  noise.loop = true;
  const rasp = ctx.createBiquadFilter();
  rasp.type = 'bandpass';
  rasp.frequency.value = 1200;
  rasp.Q.value = 1.5;
  const raspGain = ctx.createGain();
  raspGain.gain.value = 0.05;
  noise.connect(rasp).connect(raspGain).connect(lowpass);
  noise.start();

  const now = () => ctx.currentTime;
  let stopped = false;

  // starter crank: a few uneven pulses before the engine catches, then idle
  const t0 = now();
  [0, 0.1, 0.19, 0.29].forEach((d, i) => {
    out.gain.setValueAtTime(0.04, t0 + d);
    out.gain.linearRampToValueAtTime(0.2 + i * 0.05, t0 + d + 0.045);
  });
  out.gain.linearRampToValueAtTime(0.55, t0 + 0.5);

  const setRpm = (rpm: number, t: number, tc: number) => {
    const f = IDLE_HZ + rpm * (MAX_HZ - IDLE_HZ);
    oscs.forEach(({ o, mult }) => o.frequency.setTargetAtTime(f * mult, t, tc));
    am.frequency.setTargetAtTime(f / 2, t, tc);
    body.frequency.setTargetAtTime(f * 2.2, t, tc);
    lowpass.frequency.setTargetAtTime(1800 + rpm * 5200, t, tc);
    rasp.frequency.setTargetAtTime(900 + rpm * 2600, t, tc);
    raspGain.gain.setTargetAtTime(0.04 + rpm * 0.1, t, tc);
    out.gain.setTargetAtTime(0.45 + rpm * 0.35, t, tc);
  };

  return {
    rev(rpm, at, ramp = 0.25) {
      if (stopped) return;
      const t = now() + at;
      setRpm(rpm, t, Math.max(ramp / 3, 0.01));
      // bouncing off the limiter
      if (rpm >= 0.95) {
        const start = t + ramp;
        for (let k = 0; k < 6; k++) {
          const s = start + k * 0.07;
          out.gain.setTargetAtTime(0.35, s, 0.005);
          out.gain.setTargetAtTime(0.8, s + 0.035, 0.005);
        }
      }
    },
    whoosh(at, dur = 0.9) {
      if (stopped) return;
      const t = now() + at;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(ctx, dur);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.8;
      bp.frequency.setValueAtTime(400, t);
      bp.frequency.exponentialRampToValueAtTime(3500, t + dur * 0.6);
      bp.frequency.exponentialRampToValueAtTime(600, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.5, t + dur * 0.55);
      g.gain.linearRampToValueAtTime(0, t + dur);
      src.connect(bp).connect(g).connect(comp);
      src.start(t);
      src.stop(t + dur);
      // Doppler-style pitch drop as the car passes the camera
      oscs.forEach(({ o, mult }) => o.frequency.setTargetAtTime(MAX_HZ * 0.7 * mult, t + dur * 0.55, 0.15));
    },
    stop(at = 0) {
      if (stopped) return;
      stopped = true;
      const t = now() + at;
      out.gain.cancelScheduledValues(t);
      out.gain.setTargetAtTime(0, t, 0.3);
      window.setTimeout(() => {
        oscs.forEach(({ o }) => o.stop());
        am.stop();
        noise.stop();
        if (ctx.state !== 'closed') void ctx.close().catch(() => {});
      }, (at + 1.8) * 1000);
    },
  };
}
