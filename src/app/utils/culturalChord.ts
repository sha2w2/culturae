// Cultural Chord Stamp — generates a unique synthesized sound from atlas region IDs
// Uses the shared Web Audio infrastructure from sounds.ts — zero external audio files

import { getVolume, getAudioContext, getMasterGain } from "./sounds";

export interface ChordLayer {
  regionId: string;
  continent: string;
  waveform: OscillatorType;
  frequency: number;
  label: string;
  detune?: number;
  useFilter?: boolean;
  filterFreq?: number;
  paired?: boolean; // for detuned pairs (Europe)
}

// Direction → frequency offset within each continent's range
const DIRECTION_FREQ_MAP: Record<string, number> = {
  north: 0,
  east: 0.33,
  south: 0.66,
  west: 1,
};

function getDirectionOffset(regionId: string): number {
  for (const [dir, offset] of Object.entries(DIRECTION_FREQ_MAP)) {
    if (regionId.endsWith(`-${dir}`)) return offset;
  }
  return 0.5; // fallback (e.g., "antarctica" has no direction)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Maps a region ID to its continent-specific oscillator configuration.
 */
export function regionToChordLayer(regionId: string): ChordLayer {
  const t = getDirectionOffset(regionId);

  // Africa — sine waves, 220–440Hz
  if (regionId.startsWith("africa")) {
    const freq = Math.round(lerp(220, 440, t));
    return {
      regionId,
      continent: "Africa",
      waveform: "sine",
      frequency: freq,
      label: `African Sine (${freq}Hz)`,
    };
  }

  // Asia — triangle waves, 528–660Hz
  if (regionId.startsWith("asia")) {
    const freq = Math.round(lerp(528, 660, t));
    return {
      regionId,
      continent: "Asia",
      waveform: "triangle",
      frequency: freq,
      label: `Asian Triangle (${freq}Hz)`,
    };
  }

  // Europe — detuned sawtooth pairs, 330–494Hz
  if (regionId.startsWith("europe")) {
    const freq = Math.round(lerp(330, 494, t));
    return {
      regionId,
      continent: "Europe",
      waveform: "sawtooth",
      frequency: freq,
      detune: 8,
      paired: true,
      label: `European Sawtooth Pair (${freq}Hz)`,
    };
  }

  // Americas (North & South) — square waves, 396–528Hz
  if (regionId.startsWith("namerica") || regionId.startsWith("samerica")) {
    const freq = Math.round(lerp(396, 528, t));
    const subContinent = regionId.startsWith("namerica") ? "N. American" : "S. American";
    return {
      regionId,
      continent: "Americas",
      waveform: "square",
      frequency: freq,
      label: `${subContinent} Square (${freq}Hz)`,
    };
  }

  // Oceania — filtered sine, 174–220Hz
  if (regionId.startsWith("oceania")) {
    const freq = Math.round(lerp(174, 220, t));
    return {
      regionId,
      continent: "Oceania",
      waveform: "sine",
      frequency: freq,
      useFilter: true,
      filterFreq: 400,
      label: `Oceanian Filtered Sine (${freq}Hz)`,
    };
  }

  // Antarctica — deep sine at 110Hz
  if (regionId.startsWith("antarctica")) {
    return {
      regionId,
      continent: "Antarctica",
      waveform: "sine",
      frequency: 110,
      label: `Antarctic Deep Sine (110Hz)`,
    };
  }

  // Fallback
  return {
    regionId,
    continent: "Unknown",
    waveform: "sine",
    frequency: 261,
    label: `Unknown Sine (261Hz)`,
  };
}

export interface CulturalChordResult {
  layers: ChordLayer[];
  analyser: AnalyserNode;
  duration: number; // seconds
  stop: () => void;
}

/**
 * Generates and plays a Cultural Chord from an array of atlas region IDs.
 * Routes through the shared master gain from sounds.ts so global volume control works.
 * Returns the AnalyserNode for waveform visualization and layer metadata for the Acoustic DNA label.
 */
export function generateCulturalChord(
  regionIds: string[],
): CulturalChordResult | null {
  if (!regionIds.length) return null;
  if (getVolume() === 0) return null;

  const DURATION = 4; // seconds
  // Very quiet per-layer volume — the master gain from sounds.ts handles overall volume
  const LAYER_VOLUME = 0.018;

  try {
    const ctx = getAudioContext();
    if (ctx.state === "suspended") ctx.resume();
    const master = getMasterGain();

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.85;

    // Chord-level gain that feeds into the shared master
    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(1, ctx.currentTime);
    chordGain.connect(analyser);
    analyser.connect(master);

    const layers = regionIds.map((id) => regionToChordLayer(id));
    const oscillators: OscillatorNode[] = [];

    layers.forEach((layer) => {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(LAYER_VOLUME, ctx.currentTime);
      // Linear fade out over final 1.5 seconds
      gain.gain.setValueAtTime(LAYER_VOLUME, ctx.currentTime + DURATION - 1.5);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + DURATION);

      if (layer.useFilter) {
        // Oceania — sine through lowpass filter
        const osc = ctx.createOscillator();
        osc.type = layer.waveform;
        osc.frequency.value = layer.frequency;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = layer.filterFreq || 400;
        filter.Q.value = 2;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(chordGain);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + DURATION);
        oscillators.push(osc);
      } else if (layer.paired) {
        // Europe — detuned sawtooth pair
        const detune = layer.detune || 8;
        const osc1 = ctx.createOscillator();
        osc1.type = layer.waveform;
        osc1.frequency.value = layer.frequency;
        osc1.detune.value = -detune;
        const osc2 = ctx.createOscillator();
        osc2.type = layer.waveform;
        osc2.frequency.value = layer.frequency;
        osc2.detune.value = detune;

        // Half volume each since it's a pair
        const pairGain = ctx.createGain();
        pairGain.gain.value = 0.5;

        osc1.connect(pairGain);
        osc2.connect(pairGain);
        pairGain.connect(gain);
        gain.connect(chordGain);
        osc1.start(ctx.currentTime);
        osc2.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + DURATION);
        osc2.stop(ctx.currentTime + DURATION);
        oscillators.push(osc1, osc2);
      } else {
        // Standard oscillator
        const osc = ctx.createOscillator();
        osc.type = layer.waveform;
        osc.frequency.value = layer.frequency;
        if (layer.detune) osc.detune.value = layer.detune;
        osc.connect(gain);
        gain.connect(chordGain);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + DURATION);
        oscillators.push(osc);
      }
    });

    const stop = () => {
      try {
        chordGain.gain.cancelScheduledValues(ctx.currentTime);
        chordGain.gain.setValueAtTime(chordGain.gain.value, ctx.currentTime);
        chordGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.1);
        oscillators.forEach((osc) => {
          try { osc.stop(ctx.currentTime + 0.15); } catch {}
        });
      } catch {}
    };

    return { layers, analyser, duration: DURATION, stop };
  } catch {
    return null;
  }
}
