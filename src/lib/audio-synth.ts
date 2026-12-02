import type { SynthPreset } from "@/lib/music";

type Step = {
  notes: number[];
  durationSec: number;
};

// Soft warm chord progressions & music-box notes in Hz
const PRESET_SEQUENCES: Record<SynthPreset, Step[]> = {
  "warm-chords": [
    { notes: [261.63, 329.63, 392.0, 493.88], durationSec: 1.6 }, // Cmaj7
    { notes: [587.33], durationSec: 0.45 },
    { notes: [523.25], durationSec: 0.45 },
    { notes: [220.0, 261.63, 329.63, 392.0], durationSec: 1.6 }, // Am7
    { notes: [493.88], durationSec: 0.45 },
    { notes: [440.0], durationSec: 0.45 },
    { notes: [174.61, 220.0, 261.63, 329.63], durationSec: 1.6 }, // Fmaj7
    { notes: [392.0], durationSec: 0.5 },
    { notes: [196.0, 246.94, 293.66, 392.0], durationSec: 1.6 }, // G6
  ],
  "birthday-box": [
    { notes: [392.0, 261.63], durationSec: 0.42 }, // G4
    { notes: [392.0], durationSec: 0.32 },
    { notes: [440.0, 329.63], durationSec: 0.72 }, // A4
    { notes: [392.0], durationSec: 0.72 }, // G4
    { notes: [523.25, 261.63], durationSec: 0.72 }, // C5
    { notes: [493.88, 196.0], durationSec: 1.25 }, // B4
    { notes: [392.0, 196.0], durationSec: 0.42 },
    { notes: [392.0], durationSec: 0.32 },
    { notes: [440.0, 293.66], durationSec: 0.72 },
    { notes: [392.0], durationSec: 0.72 },
    { notes: [587.33, 293.66], durationSec: 0.72 }, // D5
    { notes: [523.25, 261.63], durationSec: 1.35 }, // C5
  ],
  "soft-lofi": [
    { notes: [174.61, 261.63, 329.63, 440.0], durationSec: 1.8 }, // Fmaj7
    { notes: [196.0, 293.66, 349.23, 440.0], durationSec: 1.8 }, // G9sus4
    { notes: [164.81, 246.94, 329.63, 392.0], durationSec: 1.8 }, // Em7
    { notes: [220.0, 261.63, 329.63, 493.88], durationSec: 1.8 }, // Am9
  ],
};

/**
 * Lightweight zero-dependency Web Audio API synth that plays soft warm chords
 * and music-box notes whenever no external audio files are provided.
 */
export class GentleMixtapeSynth {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private activeOscs: Set<OscillatorNode> = new Set();
  private running = false;

  start(preset: SynthPreset) {
    this.stop();
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    const sequence = PRESET_SEQUENCES[preset] ?? PRESET_SEQUENCES["warm-chords"];
    let stepIndex = 0;
    this.running = true;

    const scheduleNext = () => {
      if (!this.running || !this.ctx) return;
      const step = sequence[stepIndex % sequence.length];
      stepIndex += 1;

      const now = this.ctx.currentTime;
      for (const freq of step.notes) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = preset === "birthday-box" ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now);

        const peak = 0.042 / Math.max(1, Math.sqrt(step.notes.length));
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peak, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + Math.max(0.25, step.durationSec * 0.96),
        );

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + step.durationSec + 0.05);

        this.activeOscs.add(osc);
        osc.onended = () => {
          this.activeOscs.delete(osc);
        };
      }

      this.timer = window.setTimeout(scheduleNext, step.durationSec * 1000);
    };

    scheduleNext();
  }

  stop() {
    this.running = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    for (const osc of this.activeOscs) {
      try {
        osc.stop();
      } catch {
        // Already stopped
      }
    }
    this.activeOscs.clear();
  }
}
