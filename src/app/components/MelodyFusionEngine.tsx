import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useDrag, useDrop, DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { useLivingEcosystem } from "./LivingEcosystemProvider";

// ─── TYPES ───
type Direction = "NORTH" | "SOUTH" | "EAST" | "WEST";
type Continent = "AFRICA" | "ASIA" | "EUROPE" | "AMERICAS" | "OCEANIA";

interface InstrumentInfo {
  label: string;
  desc: string;
  model: string; // Physical modeling description
  material: string; // Material character
}

interface ContinentInfo {
  id: Continent;
  name: string;
  instruments: Record<Direction, InstrumentInfo>;
}

// ─── CONTINENT DATA (Remapped per Physical Modeling Spec) ───

const CONTINENT_DATA: Record<Continent, ContinentInfo> = {
  AFRICA: {
    id: "AFRICA",
    name: "Africa",
    instruments: {
      NORTH: {
        label: "Ney Flute",
        desc: "Saharan Breath",
        model: "Overblown Tube Resonance",
        material: "Reed & Breath",
      },
      SOUTH: {
        label: "Mbira",
        desc: "Chimurenga Pulse",
        model: "Sine + 3 Inharmonic Overtones",
        material: "Metal Tines on Wood",
      },
      EAST: {
        label: "Isicathamiya",
        desc: "Zulu Vocal Harmonics",
        model: "Formant Synthesis",
        material: "Human Voice",
      },
      WEST: {
        label: "Kora",
        desc: "Griot Harp-Lute",
        model: "Karplus-Strong Plucked String",
        material: "String on Gourd",
      },
    },
  },
  ASIA: {
    id: "ASIA",
    name: "Asia",
    instruments: {
      NORTH: {
        label: "Throat Singing",
        desc: "Khoomei Overtone",
        model: "Dual-Frequency Vocal Tract",
        material: "Human Overtone",
      },
      SOUTH: {
        label: "Sitar",
        desc: "Jiwari Bridge Buzz",
        model: "Sawtooth + Waveshaper Buzz",
        material: "Metal String on Bone Bridge",
      },
      EAST: {
        label: "Shō",
        desc: "Imperial Mouth Organ",
        model: "3× Parallel Organ-Pipe Sines",
        material: "Bamboo Reed Pipes",
      },
      WEST: {
        label: "Gamelan",
        desc: "Bronze Resonance",
        model: "FM Metallic Synthesis",
        material: "Hammered Bronze",
      },
    },
  },
  EUROPE: {
    id: "EUROPE",
    name: "Europe",
    instruments: {
      NORTH: {
        label: "Uilleann Pipes",
        desc: "Celtic Drone",
        model: "Reed Bore Resonance",
        material: "Cane Reed & Leather",
      },
      SOUTH: {
        label: "Flamenco",
        desc: "Zapateado Footwork",
        model: "Noise Stomp + Wooden Thump",
        material: "Wood Floor & Leather",
      },
      EAST: {
        label: "Hardingfele",
        desc: "Sympathetic Strings",
        model: "Bowed String + Resonance",
        material: "Gut & Spruce",
      },
      WEST: {
        label: "Accordion",
        desc: "Musette Reed Chorus",
        model: "3× Detuned Saw + Reed BPF",
        material: "Metal Reeds & Bellows",
      },
    },
  },
  AMERICAS: {
    id: "AMERICAS",
    name: "Americas",
    instruments: {
      NORTH: {
        label: "Siku Panpipes",
        desc: "Andean Hocket Wind",
        model: "Overblown Noise + Chiff",
        material: "Bamboo Tubes",
      },
      SOUTH: {
        label: "Marimba",
        desc: "Wooden Mallet Strike",
        model: "LP-Filtered Square + Rapid Decay",
        material: "Rosewood Bars",
      },
      EAST: {
        label: "Slide Guitar",
        desc: "Delta Blues Bend",
        model: "Glissando String Model",
        material: "Steel String & Glass",
      },
      WEST: {
        label: "Gospel Choir",
        desc: "Harmonic Foundation",
        model: "Additive Vocal Chords",
        material: "Human Voice Ensemble",
      },
    },
  },
  OCEANIA: {
    id: "OCEANIA",
    name: "Oceania",
    instruments: {
      NORTH: {
        label: "Didgeridoo",
        desc: "Circular Breath Drone",
        model: "Formant Tube Resonance",
        material: "Termite-Hollowed Eucalyptus",
      },
      SOUTH: {
        label: "Bamboo Ensemble",
        desc: "Island Percussion",
        model: "Tube Strike Resonance",
        material: "Bamboo & Rubber",
      },
      EAST: {
        label: "Waiata",
        desc: "Māori Melodic Chant",
        model: "Pentatonic Vocal Model",
        material: "Human Voice",
      },
      WEST: {
        label: "Himene Choir",
        desc: "Polynesian Polyphony",
        model: "Layered Drone Harmonics",
        material: "Voice & Log Drum",
      },
    },
  },
};

const ITEM_TYPE = "ESSENCE";

// ─── PHYSICAL MODELING AUDIO ENGINE ───

// Utility: create noise buffer
function createNoiseBuffer(ctx: AudioContext, duration: number = 2): AudioBuffer {
  const len = ctx.sampleRate * duration;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

// Utility: Jiwari (Sitar bridge) waveshaper curve
function createJiwariCurve(amount: number = 30): Float32Array {
  const samples = 44100;
  const curve = new Float32Array(samples);
  const deg = Math.PI / 180;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    // Chebyshev-style buzz: hard clipping + harmonic injection
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    // Add high-freq metallic buzz via slight discontinuity
    if (Math.abs(x) > 0.6) {
      curve[i] += Math.sign(x) * 0.15 * Math.sin(x * amount);
    }
  }
  return curve;
}

// Karplus-Strong plucked string synthesis
function karplusStrongPluck(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  duration: number,
  startTime: number,
  filterFreq: number = 800,
  filterQ: number = 5
) {
  // Excitation: short noise burst
  const burstLen = Math.ceil(ctx.sampleRate / freq);
  const buf = ctx.createBuffer(1, burstLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < burstLen; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buf;

  // Delay line = 1/freq
  const delay = ctx.createDelay(1 / 20); // max 50ms for high freq
  delay.delayTime.value = 1 / freq;

  // Damping filter (string material simulation)
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = filterFreq;
  filter.Q.value = filterQ;

  // Feedback gain (sustain)
  const feedback = ctx.createGain();
  feedback.gain.value = 0.992; // High sustain for string

  // Gourd resonance filter
  const gourd = ctx.createBiquadFilter();
  gourd.type = "peaking";
  gourd.frequency.value = filterFreq * 0.6;
  gourd.Q.value = 8;
  gourd.gain.value = 6;

  // Output envelope
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.6, startTime);
  env.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  // Routing: source → delay → filter → feedback → delay (loop)
  // Tap output from filter
  source.connect(delay);
  delay.connect(filter);
  filter.connect(feedback);
  feedback.connect(delay);
  filter.connect(gourd);
  gourd.connect(env);
  env.connect(dest);

  source.start(startTime);
  source.stop(startTime + 0.01); // Very short excitation

  return { source, delay, filter, feedback, env };
}

class PhysicalModelingEngine {
  ctx: AudioContext | null = null;
  masterGain: GainNode | null = null;

  // Analysers for spectrum visualization
  northAnalyser: AnalyserNode | null = null;
  southAnalyser: AnalyserNode | null = null;
  eastAnalyser: AnalyserNode | null = null;
  westAnalyser: AnalyserNode | null = null;

  // Channel gains
  northGain: GainNode | null = null;
  southGain: GainNode | null = null;
  eastGain: GainNode | null = null;
  westGain: GainNode | null = null;

  // Active nodes for cleanup
  activeNodes: {
    north: AudioNode[];
    south: AudioNode[];
    east: AudioNode[];
    west: AudioNode[];
  } = { north: [], south: [], east: [], west: [] };

  // State
  continent: Continent = "AFRICA";
  activeLevels: Record<Direction, number> = { NORTH: 0, SOUTH: 0, EAST: 0, WEST: 0 };

  // Scheduler
  nextNoteTime: number = 0;
  tempo: number = 95;
  timerID: number | null = null;
  onBeat: (() => void) | null = null;

  // Synthesis log entries
  synthesisLog: Array<{ time: number; text: string }> = [];
  onLogUpdate: ((log: Array<{ time: number; text: string }>) => void) | null = null;

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AC();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.45;
    this.masterGain.connect(this.ctx.destination);

    const createStrip = () => {
      const g = this.ctx!.createGain();
      g.gain.value = 0;
      const a = this.ctx!.createAnalyser();
      a.fftSize = 2048; // Higher resolution for spectrum analysis
      a.smoothingTimeConstant = 0.75;
      g.connect(a);
      a.connect(this.masterGain!);
      return { gain: g, analyser: a };
    };

    const n = createStrip(); this.northGain = n.gain; this.northAnalyser = n.analyser;
    const s = createStrip(); this.southGain = s.gain; this.southAnalyser = s.analyser;
    const e = createStrip(); this.eastGain = e.gain; this.eastAnalyser = e.analyser;
    const w = createStrip(); this.westGain = w.gain; this.westAnalyser = w.analyser;

    this.restartDrones();
    this.nextNoteTime = this.ctx.currentTime;
    this.scheduler();
  }

  addLog(text: string) {
    this.synthesisLog = [{ time: Date.now(), text }, ...this.synthesisLog].slice(0, 20);
    this.onLogUpdate?.(this.synthesisLog);
  }

  setContinent(c: Continent) {
    if (this.continent === c) return;
    this.continent = c;
    this.addLog(`⚗ Bank: ${CONTINENT_DATA[c].name} — Instruments Loaded`);
    this.restartDrones();
  }

  restartDrones() {
    if (!this.ctx) return;

    // Stop all active drone nodes
    for (const dir of ["north", "east", "west"] as const) {
      this.activeNodes[dir].forEach((n) => {
        try { (n as any).stop?.(); (n as any).disconnect?.(); } catch (_) {}
      });
      this.activeNodes[dir] = [];
    }

    this.startNorthDrone();
    this.startEastDrone();
    this.startWestDrone();
  }

  // ════════════════════════════════════════════════════════════
  // NORTH: Atmospheric Breath Archetype
  // ════════════════════════════════════════════════════════════

  startNorthDrone() {
    if (!this.ctx || !this.northGain) return;
    const c = this.continent;

    if (c === "AFRICA") {
      // NEY FLUTE: Bandpass-filtered noise (breath) + sine tone (bore resonance)
      const noise = this.ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(this.ctx);
      noise.loop = true;
      // Breath filter
      const breathBP = this.ctx.createBiquadFilter();
      breathBP.type = "bandpass";
      breathBP.frequency.value = 620;
      breathBP.Q.value = 2.5;
      // Bore resonance
      const bore = this.ctx.createOscillator();
      bore.type = "sine";
      bore.frequency.value = 587.33; // D5
      const boreGain = this.ctx.createGain();
      boreGain.gain.value = 0.25;
      // Vibrato LFO
      const vibLfo = this.ctx.createOscillator();
      vibLfo.frequency.value = 5.5;
      const vibGain = this.ctx.createGain();
      vibGain.gain.value = 4;
      vibLfo.connect(vibGain);
      vibGain.connect(bore.frequency);
      // Breath modulation
      const breathLfo = this.ctx.createOscillator();
      breathLfo.frequency.value = 0.3;
      const breathMod = this.ctx.createGain();
      breathMod.gain.value = 200;
      breathLfo.connect(breathMod);
      breathMod.connect(breathBP.frequency);

      noise.connect(breathBP);
      bore.connect(boreGain);
      const mix = this.ctx.createGain();
      mix.gain.value = 0.5;
      breathBP.connect(mix);
      boreGain.connect(mix);
      mix.connect(this.northGain);

      noise.start(); bore.start(); vibLfo.start(); breathLfo.start();
      this.activeNodes.north.push(noise, bore, vibLfo, breathLfo);

    } else if (c === "ASIA") {
      // THROAT SINGING (Khoomei): Fundamental drone + reinforced overtone
      const fund = this.ctx.createOscillator();
      fund.type = "sawtooth";
      fund.frequency.value = 80; // Low fundamental
      // Vocal tract formant filters
      const f1 = this.ctx.createBiquadFilter();
      f1.type = "bandpass"; f1.frequency.value = 300; f1.Q.value = 12;
      const f2 = this.ctx.createBiquadFilter();
      f2.type = "bandpass"; f2.frequency.value = 800; f2.Q.value = 15;
      // Overtone isolation (the "whistle")
      const overtone = this.ctx.createBiquadFilter();
      overtone.type = "bandpass";
      overtone.frequency.value = 640; // ~8th harmonic
      overtone.Q.value = 25;
      const oGain = this.ctx.createGain();
      oGain.gain.value = 0.6;
      // LFO for subtle modulation
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.15;
      const lGain = this.ctx.createGain();
      lGain.gain.value = 30;
      lfo.connect(lGain);
      lGain.connect(overtone.frequency);

      const fundGain = this.ctx.createGain();
      fundGain.gain.value = 0.3;
      fund.connect(f1);
      fund.connect(overtone);
      overtone.connect(oGain);
      f1.connect(fundGain);
      fundGain.connect(this.northGain);
      oGain.connect(this.northGain);

      fund.start(); lfo.start();
      this.activeNodes.north.push(fund, lfo);

    } else if (c === "EUROPE") {
      // UILLEANN PIPES: Sawtooth drone + reed filter + bag pressure LFO
      const drone = this.ctx.createOscillator();
      drone.type = "sawtooth";
      drone.frequency.value = 146.83; // D3
      const reed = this.ctx.createBiquadFilter();
      reed.type = "bandpass";
      reed.frequency.value = 600;
      reed.Q.value = 4;
      // Chanter
      const chanter = this.ctx.createOscillator();
      chanter.type = "sawtooth";
      chanter.frequency.value = 293.66; // D4
      const chanterGain = this.ctx.createGain();
      chanterGain.gain.value = 0.15;
      // Bag pressure
      const bagLfo = this.ctx.createOscillator();
      bagLfo.frequency.value = 0.2;
      const bagMod = this.ctx.createGain();
      bagMod.gain.value = 0.08;
      bagLfo.connect(bagMod);

      drone.connect(reed);
      chanter.connect(chanterGain);
      const mix = this.ctx.createGain();
      mix.gain.value = 0.4;
      reed.connect(mix);
      chanterGain.connect(mix);
      bagMod.connect(mix.gain);
      mix.connect(this.northGain);

      drone.start(); chanter.start(); bagLfo.start();
      this.activeNodes.north.push(drone, chanter, bagLfo);

    } else if (c === "AMERICAS") {
      // SIKU PANPIPES: Overblown noise + chiff burst + tube resonance
      const noise = this.ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(this.ctx);
      noise.loop = true;
      // Tube resonance (HP for airy quality)
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 900;
      // Resonant tube
      const tube = this.ctx.createBiquadFilter();
      tube.type = "bandpass";
      tube.frequency.value = 1175; // D6 area
      tube.Q.value = 6;
      // Wind breath modulation
      const breathLfo = this.ctx.createOscillator();
      breathLfo.frequency.value = 0.25;
      const breathMod = this.ctx.createGain();
      breathMod.gain.value = 300;
      breathLfo.connect(breathMod);
      breathMod.connect(tube.frequency);
      // Sine fundamental for tone
      const tone = this.ctx.createOscillator();
      tone.type = "sine";
      tone.frequency.value = 587.33; // D5
      const toneGain = this.ctx.createGain();
      toneGain.gain.value = 0.2;

      noise.connect(hp);
      hp.connect(tube);
      tone.connect(toneGain);
      const mix = this.ctx.createGain();
      mix.gain.value = 0.45;
      tube.connect(mix);
      toneGain.connect(mix);
      mix.connect(this.northGain);

      noise.start(); tone.start(); breathLfo.start();
      this.activeNodes.north.push(noise, tone, breathLfo);

    } else {
      // OCEANIA - DIDGERIDOO: Formant drone + circular breathing LFO
      const saw = this.ctx.createOscillator();
      saw.type = "sawtooth";
      saw.frequency.value = 62; // B1 (deep drone)
      // Vocal tract formants
      const f1 = this.ctx.createBiquadFilter();
      f1.type = "bandpass"; f1.frequency.value = 200; f1.Q.value = 5;
      const f2 = this.ctx.createBiquadFilter();
      f2.type = "bandpass"; f2.frequency.value = 600; f2.Q.value = 3;
      const f2Gain = this.ctx.createGain();
      f2Gain.gain.value = 0.4;
      // Circular breathing LFO
      const breathLfo = this.ctx.createOscillator();
      breathLfo.frequency.value = 0.4;
      const breathMod = this.ctx.createGain();
      breathMod.gain.value = 250;
      breathLfo.connect(breathMod);
      breathMod.connect(f1.frequency);
      // Wah-wah modulation
      const wahLfo = this.ctx.createOscillator();
      wahLfo.frequency.value = 2.5;
      const wahMod = this.ctx.createGain();
      wahMod.gain.value = 150;
      wahLfo.connect(wahMod);
      wahMod.connect(f2.frequency);

      saw.connect(f1);
      saw.connect(f2);
      f2.connect(f2Gain);
      const mix = this.ctx.createGain();
      mix.gain.value = 0.5;
      f1.connect(mix);
      f2Gain.connect(mix);
      mix.connect(this.northGain);

      saw.start(); breathLfo.start(); wahLfo.start();
      this.activeNodes.north.push(saw, breathLfo, wahLfo);
    }
  }

  // ════════════════════════════════════════════════════════════
  // SOUTH: Percussive Pulse Archetype (Scheduled)
  // ════════════════════════════════════════════════════════════

  scheduleSouthNote(time: number) {
    if (!this.ctx || !this.southGain || this.activeLevels.SOUTH <= 0.01) return;
    const c = this.continent;

    if (c === "AFRICA") {
      // MBIRA: Sine base + 3 inharmonic metallic overtones
      const fund = 523.25; // C5
      const ratios = [2.32, 3.71, 5.14]; // Inharmonic = metallic character
      const gains = [0.35, 0.22, 0.12];

      // Fundamental
      const osc0 = this.ctx.createOscillator();
      osc0.type = "sine";
      osc0.frequency.value = fund;
      const env0 = this.ctx.createGain();
      env0.gain.setValueAtTime(0.5, time);
      env0.gain.exponentialRampToValueAtTime(0.001, time + 0.8);
      osc0.connect(env0);
      env0.connect(this.southGain);
      osc0.start(time);
      osc0.stop(time + 0.9);

      // Inharmonic overtones (the metallic "clinks")
      ratios.forEach((r, idx) => {
        const osc = this.ctx!.createOscillator();
        osc.type = "sine";
        osc.frequency.value = fund * r;
        const env = this.ctx!.createGain();
        // Metallic overtones decay faster
        env.gain.setValueAtTime(gains[idx], time);
        env.gain.exponentialRampToValueAtTime(0.001, time + 0.3 + idx * 0.05);
        osc.connect(env);
        env.connect(this.southGain!);
        osc.start(time);
        osc.stop(time + 0.5);
      });

      // Wood body resonance (low thump)
      const body = this.ctx.createOscillator();
      body.type = "sine";
      body.frequency.value = 180;
      const bodyEnv = this.ctx.createGain();
      bodyEnv.gain.setValueAtTime(0.15, time);
      bodyEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
      body.connect(bodyEnv);
      bodyEnv.connect(this.southGain);
      body.start(time);
      body.stop(time + 0.15);

    } else if (c === "ASIA") {
      // SITAR: Sawtooth + Jiwari waveshaper buzz + portamento
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      // Portamento: slide into the note
      const targetFreq = 293.66; // D4
      osc.frequency.setValueAtTime(targetFreq * 0.94, time); // Start slightly flat
      osc.frequency.linearRampToValueAtTime(targetFreq, time + 0.05); // 50ms slide

      // Jiwari bridge waveshaper (metallic buzz)
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = createJiwariCurve(35);
      shaper.oversample = "4x";

      // Sympathetic string resonance
      const sympathetic = this.ctx.createBiquadFilter();
      sympathetic.type = "peaking";
      sympathetic.frequency.value = targetFreq * 2;
      sympathetic.Q.value = 12;
      sympathetic.gain.value = 4;

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.35, time);
      env.gain.exponentialRampToValueAtTime(0.01, time + 1.2);

      osc.connect(shaper);
      shaper.connect(sympathetic);
      sympathetic.connect(env);
      env.connect(this.southGain);
      osc.start(time);
      osc.stop(time + 1.3);

    } else if (c === "EUROPE") {
      // FLAMENCO ZAPATEADO: White noise stomp burst + wooden thump
      // 1. Stomp burst (leather on wood floor)
      const noiseBuf = createNoiseBuffer(this.ctx, 0.1);
      const stomp = this.ctx.createBufferSource();
      stomp.buffer = noiseBuf;
      const stompHP = this.ctx.createBiquadFilter();
      stompHP.type = "highpass";
      stompHP.frequency.value = 2000;
      const stompEnv = this.ctx.createGain();
      stompEnv.gain.setValueAtTime(0.7, time);
      stompEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
      stomp.connect(stompHP);
      stompHP.connect(stompEnv);
      stompEnv.connect(this.southGain);
      stomp.start(time);
      stomp.stop(time + 0.05);

      // 2. Wooden thump (low-frequency body)
      const thump = this.ctx.createOscillator();
      thump.type = "sine";
      thump.frequency.setValueAtTime(120, time + 0.01);
      thump.frequency.exponentialRampToValueAtTime(60, time + 0.08);
      const thumpEnv = this.ctx.createGain();
      thumpEnv.gain.setValueAtTime(0.6, time + 0.01);
      thumpEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
      thump.connect(thumpEnv);
      thumpEnv.connect(this.southGain);
      thump.start(time);
      thump.stop(time + 0.2);

      // 3. Palmas (clap) on alternating beats
      if (Math.random() > 0.5) {
        const clap = this.ctx.createBufferSource();
        clap.buffer = createNoiseBuffer(this.ctx, 0.05);
        const clapBP = this.ctx.createBiquadFilter();
        clapBP.type = "bandpass";
        clapBP.frequency.value = 1500;
        clapBP.Q.value = 1;
        const clapEnv = this.ctx.createGain();
        clapEnv.gain.setValueAtTime(0.3, time + 0.005);
        clapEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
        clap.connect(clapBP);
        clapBP.connect(clapEnv);
        clapEnv.connect(this.southGain);
        clap.start(time);
        clap.stop(time + 0.05);
      }

    } else if (c === "AMERICAS") {
      // MARIMBA: LP-filtered square wave + rapid wooden decay
      const fund = 440; // A4
      const osc = this.ctx.createOscillator();
      osc.type = "square";
      osc.frequency.value = fund;
      // Low-pass filter (softens square into "wooden" tone)
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = fund * 2.5;
      lp.Q.value = 1;
      // Second harmonic for body
      const osc2 = this.ctx.createOscillator();
      osc2.type = "sine";
      osc2.frequency.value = fund * 4; // 4th harmonic
      const h2Gain = this.ctx.createGain();
      h2Gain.gain.setValueAtTime(0.08, time);
      h2Gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.5, time);
      env.gain.exponentialRampToValueAtTime(0.001, time + 0.18); // Rapid wooden decay

      osc.connect(lp);
      lp.connect(env);
      osc2.connect(h2Gain);
      h2Gain.connect(this.southGain);
      env.connect(this.southGain);
      osc.start(time);
      osc.stop(time + 0.25);
      osc2.start(time);
      osc2.stop(time + 0.12);

    } else {
      // OCEANIA - BAMBOO ENSEMBLE: Tube resonance strike
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = 350;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 350;
      bp.Q.value = 10; // Tube resonance
      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.5, time);
      env.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
      osc.connect(bp);
      bp.connect(env);
      env.connect(this.southGain);
      osc.start(time);
      osc.stop(time + 0.3);

      // Body thump
      const body = this.ctx.createOscillator();
      body.type = "sine";
      body.frequency.value = 100;
      const bEnv = this.ctx.createGain();
      bEnv.gain.setValueAtTime(0.3, time);
      bEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      body.connect(bEnv);
      bEnv.connect(this.southGain);
      body.start(time);
      body.stop(time + 0.15);
    }

    // Trigger visual beat sync
    const delay = Math.max(0, (time - this.ctx.currentTime) * 1000);
    setTimeout(() => { if (this.onBeat) this.onBeat(); }, delay);
  }

  // ════════════════════════════════════════════════════════════
  // EAST: Melodic Resonance Archetype
  // ════════════════════════════════════════════════════════════

  startEastDrone() {
    if (!this.ctx || !this.eastGain) return;
    const c = this.continent;

    if (c === "AFRICA") {
      // ISICATHAMIYA: Formant vocal harmonics (Zulu a cappella)
      const freqs = [220, 277.18, 330]; // A3, C#4, E4 (A major chord - vocal harmony)
      freqs.forEach((f, i) => {
        const osc = this.ctx!.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        // Vocal formant
        const formant = this.ctx!.createBiquadFilter();
        formant.type = "bandpass";
        formant.frequency.value = 500 + i * 300;
        formant.Q.value = 3;
        const g = this.ctx!.createGain();
        g.gain.value = 0.15;
        // Gentle vibrato
        const vib = this.ctx!.createOscillator();
        vib.frequency.value = 4 + i * 0.5;
        const vGain = this.ctx!.createGain();
        vGain.gain.value = 2;
        vib.connect(vGain);
        vGain.connect(osc.frequency);

        osc.connect(formant);
        formant.connect(g);
        g.connect(this.eastGain!);
        osc.start(); vib.start();
        this.activeNodes.east.push(osc, vib);
      });

    } else if (c === "ASIA") {
      // SHŌ: 3 parallel organ-pipe sine oscillators with slow breath attack
      const pipes = [440, 554.37, 659.25]; // A4, C#5, E5 (Aitake chord cluster)
      pipes.forEach((f) => {
        const osc = this.ctx!.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        const g = this.ctx!.createGain();
        // Slow breath attack (~800ms)
        g.gain.setValueAtTime(0, this.ctx!.currentTime);
        g.gain.linearRampToValueAtTime(0.12, this.ctx!.currentTime + 0.8);
        // Very slight detuning (organ pipe imperfection)
        const detune = this.ctx!.createOscillator();
        detune.frequency.value = 0.1;
        const dGain = this.ctx!.createGain();
        dGain.gain.value = 0.5;
        detune.connect(dGain);
        dGain.connect(osc.frequency);

        osc.connect(g);
        g.connect(this.eastGain!);
        osc.start(); detune.start();
        this.activeNodes.east.push(osc, detune);
      });

    } else if (c === "EUROPE") {
      // HARDINGFELE: Bowed string with sympathetic resonance
      const fund = this.ctx.createOscillator();
      fund.type = "sawtooth"; // Bowed string
      fund.frequency.value = 440; // A4
      const bowFilter = this.ctx.createBiquadFilter();
      bowFilter.type = "lowpass";
      bowFilter.frequency.value = 2500;
      // Sympathetic strings (characteristic of Hardanger fiddle)
      const symp1 = this.ctx.createOscillator();
      symp1.type = "sine"; symp1.frequency.value = 880; // A5
      const symp2 = this.ctx.createOscillator();
      symp2.type = "sine"; symp2.frequency.value = 660; // E5
      const sGain1 = this.ctx.createGain(); sGain1.gain.value = 0.04;
      const sGain2 = this.ctx.createGain(); sGain2.gain.value = 0.03;
      // Bow pressure LFO
      const bowLfo = this.ctx.createOscillator();
      bowLfo.frequency.value = 5.5;
      const bowMod = this.ctx.createGain();
      bowMod.gain.value = 3;
      bowLfo.connect(bowMod);
      bowMod.connect(fund.frequency);

      const fundGain = this.ctx.createGain();
      fundGain.gain.value = 0.2;
      fund.connect(bowFilter);
      bowFilter.connect(fundGain);
      symp1.connect(sGain1);
      symp2.connect(sGain2);
      fundGain.connect(this.eastGain);
      sGain1.connect(this.eastGain);
      sGain2.connect(this.eastGain);

      fund.start(); symp1.start(); symp2.start(); bowLfo.start();
      this.activeNodes.east.push(fund, symp1, symp2, bowLfo);

    } else if (c === "AMERICAS") {
      // SLIDE GUITAR: Glissando string model
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = 196; // G3
      // Slow slide LFO (glass bottleneck)
      const slide = this.ctx.createOscillator();
      slide.frequency.value = 0.15;
      const sGain = this.ctx.createGain();
      sGain.gain.value = 25; // Wide slide
      slide.connect(sGain);
      sGain.connect(osc.frequency);
      // String resonance
      const resonance = this.ctx.createBiquadFilter();
      resonance.type = "peaking";
      resonance.frequency.value = 400;
      resonance.Q.value = 3;
      resonance.gain.value = 3;

      const g = this.ctx.createGain();
      g.gain.value = 0.2;
      osc.connect(resonance);
      resonance.connect(g);
      g.connect(this.eastGain);

      osc.start(); slide.start();
      this.activeNodes.east.push(osc, slide);

    } else {
      // OCEANIA - WAIATA: Māori pentatonic vocal chant
      const freqs = [330, 392, 440]; // E4, G4, A4 (pentatonic cluster)
      freqs.forEach((f) => {
        const osc = this.ctx!.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        const formant = this.ctx!.createBiquadFilter();
        formant.type = "bandpass";
        formant.frequency.value = 700;
        formant.Q.value = 2;
        const g = this.ctx!.createGain();
        g.gain.value = 0.12;
        osc.connect(formant);
        formant.connect(g);
        g.connect(this.eastGain!);
        osc.start();
        this.activeNodes.east.push(osc);
      });
    }
  }

  // ════════════════════════════════════════════════════════════
  // WEST: Harmonic Foundation Archetype
  // ════════════════════════════════════════════════════════════

  startWestDrone() {
    if (!this.ctx || !this.westGain) return;
    const c = this.continent;

    if (c === "AFRICA") {
      // KORA: Karplus-Strong plucked string with gourd resonance
      // Self-triggering pluck pattern
      const pluckInterval = 60 / this.tempo * 0.5; // Every half beat
      const scheduleKoraPluck = () => {
        if (!this.ctx || this.activeLevels.WEST <= 0.01) return;
        const notes = [392, 440, 523.25, 440, 392]; // G4, A4, C5 pattern
        let t = this.ctx.currentTime;
        notes.forEach((freq, i) => {
          karplusStrongPluck(
            this.ctx!,
            this.westGain!,
            freq,
            pluckInterval * 0.9,
            t + i * pluckInterval,
            800, // Gourd filter freq
            5    // High Q for resonance
          );
        });
        // Reschedule
        const nextTime = (notes.length * pluckInterval) * 1000;
        const id = setTimeout(scheduleKoraPluck, nextTime);
        // Store timeout for cleanup
        (this as any)._koraTimer = id;
      };
      scheduleKoraPluck();
      // Also add a gentle gourd body resonance drone
      const bodyOsc = this.ctx.createOscillator();
      bodyOsc.type = "sine";
      bodyOsc.frequency.value = 196; // G3
      const bodyGain = this.ctx.createGain();
      bodyGain.gain.value = 0.06;
      bodyOsc.connect(bodyGain);
      bodyGain.connect(this.westGain);
      bodyOsc.start();
      this.activeNodes.west.push(bodyOsc);

    } else if (c === "ASIA") {
      // GAMELAN: FM metallic synthesis (hammered bronze)
      const fund = 523.25; // C5
      const carrier = this.ctx.createOscillator();
      carrier.type = "sine";
      carrier.frequency.value = fund;
      // FM modulator (inharmonic ratio for metallic quality)
      const mod = this.ctx.createOscillator();
      mod.type = "sine";
      mod.frequency.value = fund * 1.414; // √2 ratio = metallic
      const modGain = this.ctx.createGain();
      modGain.gain.value = 200;
      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      // Second voice (paired tuning)
      const carrier2 = this.ctx.createOscillator();
      carrier2.type = "sine";
      carrier2.frequency.value = fund * 1.02; // Slight beat frequency
      // Shimmer LFO
      const shimmer = this.ctx.createOscillator();
      shimmer.frequency.value = 6;
      const shimGain = this.ctx.createGain();
      shimGain.gain.value = 15;
      shimmer.connect(shimGain);
      shimGain.connect(carrier.frequency);

      const g1 = this.ctx.createGain(); g1.gain.value = 0.1;
      const g2 = this.ctx.createGain(); g2.gain.value = 0.08;
      carrier.connect(g1);
      carrier2.connect(g2);
      g1.connect(this.westGain);
      g2.connect(this.westGain);

      carrier.start(); mod.start(); carrier2.start(); shimmer.start();
      this.activeNodes.west.push(carrier, mod, carrier2, shimmer);

    } else if (c === "EUROPE") {
      // ACCORDION: 3 detuned sawtooth waves + reed bandpass at 1kHz
      const fund = 220; // A3
      const detunes = [-1.5, 0, 1.5]; // Hz offset for musette beating
      detunes.forEach((d) => {
        const osc = this.ctx!.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = fund + d;
        // Reed bandpass filter
        const reed = this.ctx!.createBiquadFilter();
        reed.type = "bandpass";
        reed.frequency.value = 1000; // 1kHz reed characteristic
        reed.Q.value = 2;
        const g = this.ctx!.createGain();
        g.gain.value = 0.12;
        osc.connect(reed);
        reed.connect(g);
        g.connect(this.westGain!);
        osc.start();
        this.activeNodes.west.push(osc);
      });
      // Bellows pressure LFO
      const bellows = this.ctx.createOscillator();
      bellows.frequency.value = 0.15;
      const bGain = this.ctx.createGain();
      bGain.gain.value = 0.03;
      bellows.connect(bGain);
      bGain.connect(this.westGain.gain);
      bellows.start();
      this.activeNodes.west.push(bellows);

    } else if (c === "AMERICAS") {
      // GOSPEL CHOIR: Additive vocal chords
      const chordFreqs = [196, 246.94, 293.66, 392]; // G3, B3, D4, G4
      chordFreqs.forEach((f, i) => {
        const osc = this.ctx!.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        // Vocal formant
        const formant = this.ctx!.createBiquadFilter();
        formant.type = "bandpass";
        formant.frequency.value = 400 + i * 200;
        formant.Q.value = 2;
        const g = this.ctx!.createGain();
        g.gain.value = 0.1;
        // Gentle vibrato
        const vib = this.ctx!.createOscillator();
        vib.frequency.value = 5 + i * 0.3;
        const vGain = this.ctx!.createGain();
        vGain.gain.value = 2;
        vib.connect(vGain);
        vGain.connect(osc.frequency);

        osc.connect(formant);
        formant.connect(g);
        g.connect(this.westGain!);
        osc.start(); vib.start();
        this.activeNodes.west.push(osc, vib);
      });

    } else {
      // OCEANIA - HIMENE: Polynesian polyphonic drone
      const freqs = [130.81, 164.81, 196]; // C3, E3, G3
      freqs.forEach((f) => {
        const osc = this.ctx!.createOscillator();
        osc.type = "sine";
        osc.frequency.value = f;
        const g = this.ctx!.createGain();
        g.gain.value = 0.15;
        osc.connect(g);
        g.connect(this.westGain!);
        osc.start();
        this.activeNodes.west.push(osc);
      });
    }
  }

  // ════════════════════════════════════════════════════════════
  // SCHEDULER
  // ════════════════════════════════════════════════════════════

  scheduler() {
    if (!this.ctx) return;
    while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
      this.scheduleSouthNote(this.nextNoteTime);
      this.nextNoteTime += 60.0 / this.tempo;
    }
    this.timerID = window.setTimeout(() => this.scheduler(), 25);
  }

  setLevel(direction: Direction, level: number) {
    this.activeLevels[direction] = level;
    const g =
      direction === "NORTH" ? this.northGain :
      direction === "SOUTH" ? this.southGain :
      direction === "EAST" ? this.eastGain : this.westGain;
    if (g && this.ctx) {
      g.gain.setTargetAtTime(level * 0.8, this.ctx.currentTime, 0.3);
    }
    if (level > 0) {
      const info = CONTINENT_DATA[this.continent].instruments[direction];
      this.addLog(
        `Model: ${CONTINENT_DATA[this.continent].name} ${direction} — ${info.label} [${info.model}]`
      );
    }
  }

  resume() {
    if (this.ctx?.state === "suspended") this.ctx.resume();
  }

  stop() {
    if (this.timerID) clearTimeout(this.timerID);
    if ((this as any)._koraTimer) clearTimeout((this as any)._koraTimer);
    for (const dir of ["north", "south", "east", "west"] as const) {
      if (dir === "south") continue; // south is scheduled, no persistent nodes
      (this.activeNodes as any)[dir]?.forEach((n: AudioNode) => {
        try { (n as any).stop?.(); (n as any).disconnect?.(); } catch (_) {}
      });
    }
    if (this.ctx) { this.ctx.close(); this.ctx = null; }
    this.activeNodes = { north: [], south: [], east: [], west: [] };
    this.activeLevels = { NORTH: 0, SOUTH: 0, EAST: 0, WEST: 0 };
    this.synthesisLog = [];
  }
}

const audioEngine = new PhysicalModelingEngine();

// ─── COMPONENTS ───

const DIRECTION_LABELS: Record<Direction, string> = {
  NORTH: "Atmospheric Breath",
  SOUTH: "Percussive Pulse",
  EAST: "Melodic Resonance",
  WEST: "Harmonic Foundation",
};

const ContinentSelector = ({
  current,
  onChange,
}: {
  current: Continent;
  onChange: (c: Continent) => void;
}) => (
  <div className="flex flex-wrap justify-center gap-2 mb-6">
    {(Object.values(CONTINENT_DATA) as ContinentInfo[]).map((c) => (
      <button
        key={c.id}
        onClick={() => onChange(c.id)}
        className={`px-4 py-2 rounded-full font-serif text-xs tracking-wider transition-all border
          ${
            current === c.id
              ? "bg-[#c4a52a] text-[#f4ece0] border-[#8b6914] shadow-lg shadow-[#c4a52a]/20 scale-105"
              : "bg-[#ede3d2] text-[#5a4225] border-[#5a4225]/20 hover:bg-[#e4d7c0] hover:border-[#c4a52a]/40"
          }`}
      >
        {c.name}
      </button>
    ))}
  </div>
);

const EssenceOrb = ({
  essence,
  continent,
  onClick,
  activeLevel,
}: {
  essence: { id: string; direction: Direction; color: string };
  continent: Continent;
  onClick: () => void;
  activeLevel: number;
}) => {
  const info = CONTINENT_DATA[continent].instruments[essence.direction];
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ITEM_TYPE,
    item: { direction: essence.direction },
    collect: (m) => ({ isDragging: !!m.isDragging() }),
  }));

  return (
    <motion.div
      ref={drag}
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`flex flex-col items-center gap-2 group cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-50" : "opacity-100"
      }`}
    >
      <div className="relative">
        <div
          className="w-16 h-16 rounded-full shadow-lg flex items-center justify-center border-2 transition-all group-hover:border-[#c4a52a]"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${essence.color}, #1a1005)`,
            boxShadow: `0 0 ${10 + activeLevel * 15}px ${essence.color}${activeLevel > 0 ? "60" : "20"}`,
            borderColor: activeLevel > 0 ? "#c4a52a" : "rgba(255,255,255,0.2)",
          }}
        >
          <span className="font-bold text-white/90 drop-shadow-md text-sm">
            {essence.direction[0]}
          </span>
        </div>
        {/* Level indicator ring */}
        {activeLevel > 0 && (
          <svg className="absolute inset-0 w-16 h-16 -rotate-90 pointer-events-none">
            <circle
              cx="32"
              cy="32"
              r="30"
              fill="none"
              stroke="#c4a52a"
              strokeWidth="2"
              strokeDasharray={`${activeLevel * 188.5} 188.5`}
              opacity={0.8}
            />
          </svg>
        )}
      </div>
      <div className="text-center max-w-20">
        <span className="block text-xs font-bold text-[#5a4225] group-hover:text-[#8b6914] leading-tight">
          {info.label}
        </span>
        <span className="block text-[9px] italic text-[#5a4225]/60 leading-tight">
          {info.desc}
        </span>
        <span className="block text-[8px] text-[#c4a52a]/70 font-mono mt-0.5">
          {DIRECTION_LABELS[essence.direction]}
        </span>
      </div>
    </motion.div>
  );
};

// ─── HARMONIC SPECTRUM ANALYZER ───

const AlchemicalCircle = ({
  onDrop,
  activeEssences,
  engine,
}: {
  onDrop: (dir: Direction) => void;
  activeEssences: Record<Direction, number>;
  engine: PhysicalModelingEngine;
}) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: ITEM_TYPE,
    drop: (item: { direction: Direction }) => onDrop(item.direction),
    collect: (m) => ({ isOver: !!m.isOver() }),
  }));

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Harmonic Spectrum Analyzer + Quadrant Waveform
  useEffect(() => {
    let animId: number;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas || !engine.ctx) {
        animId = requestAnimationFrame(render);
        return;
      }
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx2d.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const radius = cx - 15;

      // Draw spectrum for each quadrant
      const drawQuadrantSpectrum = (
        analyser: AnalyserNode | null,
        startAngle: number,
        color: string,
        level: number
      ) => {
        if (!analyser || level <= 0) return;

        // Frequency domain data (spectrum peaks)
        const freqBins = analyser.frequencyBinCount;
        const freqData = new Uint8Array(freqBins);
        analyser.getByteFrequencyData(freqData);

        // Time domain for waveform overlay
        const timeData = new Uint8Array(freqBins);
        analyser.getByteTimeDomainData(timeData);

        ctx2d.save();
        ctx2d.translate(cx, cy);
        ctx2d.rotate(startAngle);

        // Draw frequency spectrum bars (inner)
        const barCount = 32;
        const barSpread = Math.PI / 2.2;
        ctx2d.globalAlpha = 0.6 * level;

        for (let i = 0; i < barCount; i++) {
          const binIdx = Math.floor((i / barCount) * freqBins * 0.5); // Focus on lower half
          const amplitude = freqData[binIdx] / 255;
          const barHeight = amplitude * radius * 0.35;
          const theta = (i / barCount) * barSpread - barSpread / 2;
          const innerR = radius * 0.3;

          const x1 = Math.cos(theta) * innerR;
          const y1 = Math.sin(theta) * innerR;
          const x2 = Math.cos(theta) * (innerR + barHeight);
          const y2 = Math.sin(theta) * (innerR + barHeight);

          ctx2d.beginPath();
          ctx2d.moveTo(x1, y1);
          ctx2d.lineTo(x2, y2);
          ctx2d.strokeStyle = color;
          ctx2d.lineWidth = 2.5;
          ctx2d.shadowBlur = amplitude > 0.5 ? 8 : 3;
          ctx2d.shadowColor = color;
          ctx2d.stroke();
        }

        // Draw waveform arc (outer)
        ctx2d.globalAlpha = 0.8 * level;
        ctx2d.beginPath();
        ctx2d.strokeStyle = color;
        ctx2d.lineWidth = 1.5;
        ctx2d.shadowBlur = 4;

        const waveSegments = 64;
        for (let i = 0; i < waveSegments; i++) {
          const v = (timeData[Math.floor((i / waveSegments) * freqBins)] / 128.0) - 1;
          const r = radius * 0.65 + v * 18;
          const theta = (i / waveSegments) * (Math.PI / 2) - Math.PI / 4;
          const x = Math.cos(theta) * r;
          const y = Math.sin(theta) * r;
          if (i === 0) ctx2d.moveTo(x, y);
          else ctx2d.lineTo(x, y);
        }
        ctx2d.stroke();

        ctx2d.restore();
      };

      // Quadrant angles: North (-PI/2), East (0), South (PI/2), West (PI)
      drawQuadrantSpectrum(engine.northAnalyser, -Math.PI / 2, "#aaddff", activeEssences.NORTH);
      drawQuadrantSpectrum(engine.eastAnalyser, 0, "#ffffaa", activeEssences.EAST);
      drawQuadrantSpectrum(engine.southAnalyser, Math.PI / 2, "#ffaa88", activeEssences.SOUTH);
      drawQuadrantSpectrum(engine.westAnalyser, Math.PI, "#ddaaff", activeEssences.WEST);

      // Center glow
      const activeCount = Object.values(activeEssences).filter((v) => v > 0).length;
      const glowR = 8 + activeCount * 3;
      const grad = ctx2d.createRadialGradient(cx, cy, 0, cx, cy, glowR + 10);
      grad.addColorStop(0, "#c4a52a");
      grad.addColorStop(0.6, "#c4a52a40");
      grad.addColorStop(1, "transparent");
      ctx2d.beginPath();
      ctx2d.arc(cx, cy, glowR + 10, 0, Math.PI * 2);
      ctx2d.fillStyle = grad;
      ctx2d.fill();

      ctx2d.beginPath();
      ctx2d.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx2d.fillStyle = "#c4a52a";
      ctx2d.fill();

      // Draw quadrant labels
      ctx2d.font = "9px serif";
      ctx2d.fillStyle = "#5a422580";
      ctx2d.textAlign = "center";
      ctx2d.fillText("N", cx, 20);
      ctx2d.fillText("S", cx, h - 10);
      ctx2d.fillText("E", w - 12, cy + 3);
      ctx2d.fillText("W", 14, cy + 3);

      animId = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(animId);
  }, [engine, activeEssences]);

  return (
    <div
      ref={drop}
      className={`relative w-72 h-72 md:w-96 md:h-96 rounded-full border-4 transition-all duration-500 flex items-center justify-center
        ${
          isOver
            ? "border-[#c4a52a] bg-[#c4a52a]/10 scale-105"
            : "border-[#5a4225]/20 bg-[#1a1005]/90"
        }`}
      style={{
        boxShadow: isOver
          ? "0 0 40px #c4a52a30, inset 0 0 30px #c4a52a10"
          : "inset 0 0 40px #00000040",
      }}
    >
      {/* Sacred Geometry */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-10 animate-[spin_90s_linear_infinite]"
        viewBox="0 0 100 100"
      >
        <circle cx="50" cy="50" r="48" stroke="#c4a52a" fill="none" strokeDasharray="4 2" />
        <rect
          x="25"
          y="25"
          width="50"
          height="50"
          stroke="#c4a52a"
          fill="none"
          transform="rotate(45 50 50)"
        />
        <circle cx="50" cy="50" r="20" stroke="#c4a52a" fill="none" />
        {/* Cross lines for quadrant division */}
        <line x1="50" y1="5" x2="50" y2="95" stroke="#c4a52a" strokeWidth="0.3" opacity="0.3" />
        <line x1="5" y1="50" x2="95" y2="50" stroke="#c4a52a" strokeWidth="0.3" opacity="0.3" />
      </svg>

      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className="w-full h-full rounded-full"
      />

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-10">
        <span className="text-[8px] font-serif tracking-[0.25em] text-[#c4a52a]/60 uppercase">
          Harmonic
        </span>
        <br />
        <span className="text-[7px] font-serif tracking-[0.2em] text-[#c4a52a]/40 uppercase">
          Spectrum
        </span>
      </div>
    </div>
  );
};

// ─── SYNTHESIS SCROLL (Log Panel) ───

const SynthesisScroll = ({
  activeEssences,
  continent,
  synthLog,
}: {
  activeEssences: Record<Direction, number>;
  continent: Continent;
  synthLog: Array<{ time: number; text: string }>;
}) => {
  const hasActive = Object.values(activeEssences).some((v) => v > 0);

  return (
    <div className="bg-[#1a1005]/80 border-2 border-[#c4a52a]/20 p-5 rounded-lg shadow-inner h-72 w-full overflow-y-auto font-serif text-[#e8d9b8] backdrop-blur-sm">
      <h3 className="text-sm border-b border-[#c4a52a]/20 pb-2 mb-3 font-bold tracking-[0.2em] text-[#c4a52a] uppercase">
        Synthesis Scroll
      </h3>

      {!hasActive ? (
        <p className="italic opacity-40 text-xs">
          Select a continent and infuse essences to begin physical modeling synthesis...
        </p>
      ) : (
        <div className="space-y-3">
          {/* Active instrument models */}
          {(["NORTH", "SOUTH", "EAST", "WEST"] as Direction[]).map((dir) => {
            const level = activeEssences[dir];
            if (level === 0) return null;
            const info = CONTINENT_DATA[continent].instruments[dir];
            return (
              <motion.div
                key={dir}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-xs border-l-2 border-[#c4a52a] pl-3"
              >
                <div className="flex justify-between items-center opacity-60 mb-0.5">
                  <span className="font-mono text-[10px]">
                    {dir} · {Math.round(level * 100)}%
                  </span>
                  <span className="text-[9px] text-[#c4a52a]">{info.material}</span>
                </div>
                <div className="font-bold text-[#e8d9b8]">
                  Model: {CONTINENT_DATA[continent].name} {dir} — {info.label}
                </div>
                <div className="text-[10px] italic text-[#c4a52a]/80 mt-0.5">
                  {info.model}
                </div>
                <div className="text-[10px] text-[#e8d9b8]/50">{info.desc}</div>
              </motion.div>
            );
          })}

          {/* Synthesis log entries */}
          {synthLog.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[#c4a52a]/10">
              <span className="text-[9px] tracking-widest text-[#c4a52a]/50 uppercase">
                Engine Log
              </span>
              {synthLog.slice(0, 6).map((entry, i) => (
                <motion.div
                  key={entry.time + i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-[10px] text-[#e8d9b8]/40 mt-1 font-mono leading-tight"
                >
                  {entry.text}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── MAIN COMPONENT ───

export function MelodyFusionEngine() {
  const { triggerSouthPulse } = useLivingEcosystem();
  const [continent, setContinentState] = useState<Continent>("AFRICA");
  const [activeEssences, setActiveEssences] = useState<Record<Direction, number>>({
    NORTH: 0,
    SOUTH: 0,
    EAST: 0,
    WEST: 0,
  });
  const [isAudioInit, setIsAudioInit] = useState(false);
  const [synthLog, setSynthLog] = useState<Array<{ time: number; text: string }>>([]);

  const initAudio = () => {
    if (!isAudioInit) {
      audioEngine.init();
      audioEngine.onBeat = triggerSouthPulse;
      audioEngine.onLogUpdate = setSynthLog;
      setIsAudioInit(true);
    }
    audioEngine.resume();
  };

  const updateContinent = (c: Continent) => {
    setContinentState(c);
    if (isAudioInit) audioEngine.setContinent(c);
  };

  const handleInteract = (dir: Direction) => {
    initAudio();
    setActiveEssences((prev) => {
      const newLevel = Math.min((prev[dir] || 0) + 0.25, 1.0);
      audioEngine.setLevel(dir, newLevel);
      return { ...prev, [dir]: newLevel };
    });
  };

  const handleReset = () => {
    setActiveEssences({ NORTH: 0, SOUTH: 0, EAST: 0, WEST: 0 });
    audioEngine.setLevel("NORTH", 0);
    audioEngine.setLevel("SOUTH", 0);
    audioEngine.setLevel("EAST", 0);
    audioEngine.setLevel("WEST", 0);
    audioEngine.synthesisLog = [];
    setSynthLog([]);
  };

  useEffect(() => {
    return () => {
      audioEngine.stop();
    };
  }, []);

  const essences = [
    { id: "north", direction: "NORTH" as const, color: "#aaddff" },
    { id: "south", direction: "SOUTH" as const, color: "#ffaa88" },
    { id: "east", direction: "EAST" as const, color: "#ffffaa" },
    { id: "west", direction: "WEST" as const, color: "#ddaaff" },
  ];

  return (
    <DndProvider backend={HTML5Backend}>
      <div
        className="flex flex-col items-center w-full max-w-6xl mx-auto p-4 relative"
        onClick={initAudio}
      >
        {/* Header */}
        <div className="text-center mb-4">
          <h2 className="font-serif text-lg tracking-[0.15em] text-[#c4a52a] uppercase">
            Digital Ethnomusicology Engine
          </h2>
          <p className="text-[10px] text-[#5a4225]/60 tracking-widest font-serif mt-1">
            Physical Modeling Synthesis · Acoustic DNA · Cultural Authenticity
          </p>
        </div>

        <ContinentSelector current={continent} onChange={updateContinent} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center w-full">
          {/* Left: Essence Orbs */}
          <div className="grid grid-cols-2 gap-y-8 gap-x-4 justify-items-center order-2 md:order-1">
            {essences.map((e) => (
              <EssenceOrb
                key={e.id}
                essence={e}
                continent={continent}
                onClick={() => handleInteract(e.direction)}
                activeLevel={activeEssences[e.direction]}
              />
            ))}
          </div>

          {/* Center: Alchemical Circle with Spectrum Analyzer */}
          <div className="flex flex-col items-center order-1 md:order-2">
            <AlchemicalCircle
              onDrop={handleInteract}
              activeEssences={activeEssences}
              engine={audioEngine}
            />
          </div>

          {/* Right: Synthesis Scroll */}
          <div className="order-3">
            <SynthesisScroll
              activeEssences={activeEssences}
              continent={continent}
              synthLog={synthLog}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="mt-10 flex gap-4">
          <button
            onClick={handleReset}
            className="px-6 py-2 border border-[#c4a52a]/40 text-[#c4a52a] hover:bg-[#c4a52a] hover:text-[#1a1005] transition-colors rounded uppercase tracking-widest text-xs font-serif"
          >
            Purify Vessel
          </button>
        </div>

        {/* Audio Init Overlay */}
        {!isAudioInit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/30 backdrop-blur-[3px] flex items-center justify-center z-50 rounded-xl cursor-pointer"
          >
            <div className="bg-[#1a1005] p-6 rounded-lg shadow-xl border-2 border-[#c4a52a] text-[#c4a52a] font-serif text-lg tracking-wider">
              <div className="text-center">
                <div className="text-2xl mb-2">⚗</div>
                Tap to Ignite the Forge
                <div className="text-[10px] text-[#c4a52a]/50 mt-2 tracking-widest">
                  PHYSICAL MODELING SYNTHESIS
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </DndProvider>
  );
}
