// Sound effects manager for Culturae using Web Audio API
// Global volume system — all audio routes through a single master GainNode

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let _volume = 0.5; // 0..1
let bgOsc: OscillatorNode | null = null;
let bgGain: GainNode | null = null;
let bgPlaying = false;

// Hydrate persisted volume
try {
  const stored = localStorage.getItem("culturae_volume");
  if (stored !== null) _volume = Math.max(0, Math.min(1, parseFloat(stored)));
} catch {}

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = _volume;
    masterGain.connect(audioCtx.destination);
  }
  return audioCtx;
}

/** Return the shared master GainNode (creates context if needed) */
function getMaster(): GainNode {
  getCtx(); // ensure created
  return masterGain!;
}

/** Expose the shared AudioContext so other modules can reuse it */
export function getAudioContext(): AudioContext {
  return getCtx();
}

/** Expose the shared master GainNode for routing */
export function getMasterGain(): GainNode {
  return getMaster();
}

// ─── Volume API ────────────────────────────────────
export function getVolume(): number {
  return _volume;
}

export function setVolume(v: number) {
  _volume = Math.max(0, Math.min(1, v));
  try { localStorage.setItem("culturae_volume", String(_volume)); } catch {}
  if (masterGain) {
    masterGain.gain.setTargetAtTime(_volume, getCtx().currentTime, 0.08);
  }
}

export function isMuted(): boolean {
  return _volume === 0;
}

export function setMuted(m: boolean) {
  if (m) {
    setVolume(0);
  } else {
    // Restore to a sensible default if unmuting from 0
    setVolume(0.5);
  }
}

// ─── Sound Effects ────────────────────────────────────

function playTone(freq: number, duration: number, type: OscillatorType = "sine", volume = 0.08, detune = 0) {
  if (_volume === 0) return;
  try {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    gain.gain.value = volume;
    gain.gain.setTargetAtTime(0, ctx.currentTime + duration * 0.7, duration * 0.2);
    osc.connect(gain).connect(getMaster());
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {}
}

// Button click: short crisp tone
export function playClick() {
  playTone(800, 0.06, "triangle", 0.05);
}

// Panel slide: ascending sweep
export function playReveal() {
  if (_volume === 0) return;
  try {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.setTargetAtTime(0, ctx.currentTime + 0.15, 0.08);
    osc.connect(gain).connect(getMaster());
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
}

// Success chime: two ascending notes
export function playSuccess() {
  playTone(523, 0.15, "sine", 0.06);
  setTimeout(() => playTone(659, 0.15, "sine", 0.06), 100);
  setTimeout(() => playTone(784, 0.2, "sine", 0.06), 200);
}

// Page transition: low whoosh
export function playTransition() {
  if (_volume === 0) return;
  try {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.setTargetAtTime(0, ctx.currentTime + 0.25, 0.1);
    osc.connect(gain).connect(getMaster());
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {}
}

// Checkbox toggle: subtle tick
export function playTick() {
  playTone(1200, 0.03, "square", 0.03);
}

// Error/warning
export function playWarn() {
  playTone(300, 0.12, "sawtooth", 0.04);
  setTimeout(() => playTone(250, 0.15, "sawtooth", 0.04), 120);
}

// Start ambient background drone — disabled (removed background noise)
export function startBgMusic() {
  // no-op: background drone removed by design
}

export function stopBgMusic() {
  // no-op: background drone removed by design
}