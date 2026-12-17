"use client";

import {
  computeStepIndexAtOffset,
  getDashSongSpec,
  scheduleDashStep,
  type DashSectionKind,
  type DashSongSpec,
} from "./dash-sequencer";

export type PulseInstrument = "kalimba" | "synth" | "bell" | "lofi";

// 2-octave D-Major Pentatonic + melodic extensions (15 consonant notes)
export const PULSE_NOTES_HZ = [
  146.83, // D3
  164.81, // E3
  185.0,  // F#3
  220.0,  // A3
  246.94, // B3
  293.66, // D4
  329.63, // E4
  369.99, // F#4
  440.0,  // A4
  493.88, // B4
  587.33, // D5
  659.25, // E5
  739.99, // F#5
  880.0,  // A5
  987.77, // B5
] as const;

const PENTATONIC_D_MAJOR = [
  293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0,
] as const;

const STORAGE_KEY = "aura_lounge_muted";
const DASH_LOOKAHEAD_SEC = 0.1;
const DASH_SCHEDULER_TICK_MS = 25;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private masterVolume = 1.0;
  private musicVolume = 0.75;
  private sfxVolume = 0.85;
  private initializedPref = false;
  private mutedListeners = new Set<(muted: boolean) => void>();

  // DASH lookahead music sequencer state
  private musicMasterGain: GainNode | null = null;
  private beatTimer: number | null = null;
  private currentSongSpec: DashSongSpec = getDashSongSpec("dawn");
  private currentSongBpm = 118;
  private currentSectionKind: DashSectionKind = "drop";
  private nextStepTime = 0;
  private beatStep = 0;
  private songRunning = false;

  private ensurePref() {
    if (this.initializedPref || typeof window === "undefined") return;
    this.initializedPref = true;
    try {
      this.muted = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      this.muted = false;
    }
  }

  private getEffectiveMusicGain(): number {
    if (this.muted) return 0;
    return this.masterVolume * this.musicVolume;
  }

  private getEffectiveSfxVolume(): number {
    if (this.muted) return 0;
    return this.masterVolume * this.sfxVolume;
  }

  private syncMusicMasterGain(fadeSec = 0.05): void {
    const ctx = this.ctx;
    const gainNode = this.musicMasterGain;
    if (!ctx || !gainNode) return;
    const target = this.getEffectiveMusicGain();
    const now = ctx.currentTime;
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(gainNode.gain.value, now);
    gainNode.gain.linearRampToValueAtTime(target, now + Math.max(0.015, fadeSec));
  }

  private ensureMusicMasterGain(ctx: AudioContext): GainNode {
    if (!this.musicMasterGain) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(this.getEffectiveMusicGain(), ctx.currentTime);
      g.connect(ctx.destination);
      this.musicMasterGain = g;
    }
    return this.musicMasterGain;
  }

  public getMasterVolume(): number {
    return this.masterVolume;
  }

  public setMasterVolume(v: number): void {
    this.masterVolume = Math.max(0, Math.min(1, v));
    this.syncMusicMasterGain(0.04);
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setMusicVolume(v: number): void {
    this.musicVolume = Math.max(0, Math.min(1, v));
    this.syncMusicMasterGain(0.04);
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setSfxVolume(v: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, v));
  }

  public isMuted(): boolean {
    this.ensurePref();
    return this.muted;
  }

  public subscribeMuted(listener: (muted: boolean) => void): () => void {
    this.mutedListeners.add(listener);
    return () => {
      this.mutedListeners.delete(listener);
    };
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    this.initializedPref = true;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore storage restrictions
      }
    }
    this.mutedListeners.forEach((cb) => cb(next));
    if (next) {
      this.stopDashSong();
    } else {
      this.unlock();
      this.syncMusicMasterGain(0.05);
      this.playHoverTick(520);
    }
  }

  public unlock(): AudioContext | null {
    this.ensurePref();
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public vibrate(ms = 8): void {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(ms);
      } catch {
        // ignore
      }
    }
  }

  public playHoverTick(freq = 640): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.025);

    gain.gain.setValueAtTime(0.035 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.032);
  }

  public playSliderTick(): void {
    this.playHoverTick(720);
  }

  public playStarUnlock(): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.095 * vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.44);
    });
  }

  public playRouteSnap(): void {
    if (this.isMuted()) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(390, now + 0.055);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
    this.vibrate(10);
  }

  public playRouteDisconnect(): void {
    if (this.isMuted()) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.07);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playSignalResolved(streak = 0, isVip = false): void {
    if (this.isMuted()) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const idx = Math.abs(streak) % PENTATONIC_D_MAJOR.length;
    const baseFreq = PENTATONIC_D_MAJOR[idx] ?? 440;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseFreq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(isVip ? 0.12 : 0.085, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (isVip ? 0.42 : 0.28));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (isVip ? 0.44 : 0.3));
  }

  public playShiftChime(): void {
    if (this.isMuted()) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [293.66, 440.0, 587.33];
    notes.forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.44);
    });
  }

  public playBreach(): void {
    if (this.isMuted()) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.22);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
    this.vibrate(25);
  }

  // ── DASH (Geometry Dash-inspired) Foley & Procedural Groove ────────

  public playDashJump(): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.07);
    gain.gain.setValueAtTime(0.085 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playBallFlip(gravityDir: 1 | -1): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const startF = gravityDir === -1 ? 260 : 390;
    const endF = gravityDir === -1 ? 420 : 210;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.065);
    gain.gain.setValueAtTime(0.08 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  public playUfoHop(): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.06);
    gain.gain.setValueAtTime(0.08 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playDashPad(): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.14);
    gain.gain.setValueAtTime(0.12 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
    this.vibrate(14);
  }

  public playDashOrb(): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.02);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.11 + i * 0.02);
      gain.gain.setValueAtTime(0.09 * vol, now + i * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18 + i * 0.02);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.02);
      osc.stop(now + 0.2 + i * 0.02);
    });
    this.vibrate(10);
  }

  public playDashCollect(): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((freq, i) => {
      const t = now + i * 0.035;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playDashCoin(): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [739.99, 987.77, 1479.98].forEach((freq, i) => {
      const t = now + i * 0.03;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.085 * vol, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.27);
    });
    this.vibrate(12);
  }

  public playDashCheckpoint(): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 659.25].forEach((freq, i) => {
      const t = now + i * 0.04;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.075 * vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  public playDashPortal(portalType?: string): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    const kind = portalType ?? "";
    const isSpeed = kind.includes("speed");
    const isGravity = kind.includes("gravity");
    const isWave = kind.includes("wave");

    osc.type = isSpeed ? "sawtooth" : isWave ? "sine" : "triangle";
    osc2.type = "sine";
    const startF = isGravity ? 520 : isSpeed ? 260 : 340;
    const endF = isGravity ? 240 : isSpeed ? 980 : 680;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.18);
    osc2.frequency.setValueAtTime(startF * 1.5, now);
    osc2.frequency.exponentialRampToValueAtTime(endF * 1.25, now + 0.18);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08 * vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.23);
    osc2.stop(now + 0.23);
    this.vibrate(10);
  }

  public playDashWaveShift(ascending: boolean): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(ascending ? 290 : 510, now);
    osc.frequency.exponentialRampToValueAtTime(ascending ? 520 : 280, now + 0.045);
    gain.gain.setValueAtTime(0.048 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playDashCrash(): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Low kinetic impact thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.24);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(90, now + 0.24);

    gain.gain.setValueAtTime(0.14 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
    this.vibrate(28);
  }

  public playDashVictory(): void {
    const vol = this.getEffectiveSfxVolume();
    if (vol <= 0.01) return;
    const ctx = this.unlock();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [293.66, 369.99, 440.0, 587.33, 739.99, 880.0];
    chord.forEach((freq, i) => {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.09 * vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  private pumpDashScheduler = (): void => {
    if (!this.songRunning || this.isMuted()) {
      this.stopDashSong();
      return;
    }
    const ctx = this.ctx;
    if (!ctx) return;
    const dest = this.ensureMusicMasterGain(ctx);
    const stepSec = 60 / Math.max(40, this.currentSongBpm) / this.currentSongSpec.stepsPerBeat;

    while (this.nextStepTime < ctx.currentTime + DASH_LOOKAHEAD_SEC) {
      if (this.getEffectiveMusicGain() > 0.005) {
        scheduleDashStep(
          ctx,
          dest,
          this.currentSongSpec,
          this.beatStep,
          this.nextStepTime,
          this.currentSectionKind,
          this.currentSongBpm
        );
      }
      this.nextStepTime += stepSec;
      this.beatStep += 1;
    }
  };

  /** Start lookahead WebAudio stage track with optional seek offset and smooth ~0.28s fade-in. */
  public startDashSong(
    songId: string,
    bpm?: number,
    offsetSec = 0,
    section: DashSectionKind = "drop",
    fadeSec = 0.28
  ): void {
    this.stopDashSong();
    if (this.isMuted() || typeof window === "undefined") return;
    const ctx = this.unlock();
    if (!ctx) return;

    const spec = getDashSongSpec(songId);
    const effectiveBpm = Math.max(40, bpm ?? spec.bpm);
    const phase = computeStepIndexAtOffset(offsetSec, effectiveBpm, spec.stepsPerBeat);

    this.currentSongSpec = spec;
    this.currentSongBpm = effectiveBpm;
    this.currentSectionKind = section;
    this.beatStep = phase.stepIndex;
    this.nextStepTime = ctx.currentTime + Math.max(0.015, phase.nextStepDelaySec);
    this.songRunning = true;

    const masterGain = this.ensureMusicMasterGain(ctx);
    const targetVol = this.getEffectiveMusicGain();
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(targetVol, now + Math.max(0.04, fadeSec));

    this.pumpDashScheduler();
    this.beatTimer = window.setInterval(this.pumpDashScheduler, DASH_SCHEDULER_TICK_MS);
  }

  /** Re-sync the running song cursor to elapsedSeconds (Practice checkpoint respawn with 0.28s fade-in). */
  public seekDashSong(
    offsetSec: number,
    section?: DashSectionKind,
    songId?: string,
    bpm?: number
  ): void {
    if (section) {
      this.currentSectionKind = section;
    }
    if (!this.songRunning) {
      this.startDashSong(
        songId ?? this.currentSongSpec.id,
        bpm ?? this.currentSongBpm,
        offsetSec,
        this.currentSectionKind,
        0.28
      );
      return;
    }
    const ctx = this.ctx;
    if (!ctx) return;
    const phase = computeStepIndexAtOffset(
      offsetSec,
      this.currentSongBpm,
      this.currentSongSpec.stepsPerBeat
    );
    this.beatStep = phase.stepIndex;
    this.nextStepTime = ctx.currentTime + Math.max(0.02, phase.nextStepDelaySec);

    const masterGain = this.ensureMusicMasterGain(ctx);
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(this.getEffectiveMusicGain(), now + 0.28);
  }

  /** Dynamically modulate stem arrangement (intro / build / drop / break / climax) without restarting the clock. */
  public setDashSection(section: DashSectionKind): void {
    this.currentSectionKind = section;
  }

  public stopDashSong(): void {
    this.songRunning = false;
    if (this.beatTimer !== null && typeof window !== "undefined") {
      window.clearInterval(this.beatTimer);
      this.beatTimer = null;
    }
    const ctx = this.ctx;
    const masterGain = this.musicMasterGain;
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.045);
    }
  }

  /** Backward-compatible beat launcher wrapper. */
  public startDashBeat(bpm = 128): void {
    this.startDashSong("prism", bpm, 0, "drop", 0.16);
  }

  public stopDashBeat(): void {
    this.stopDashSong();
  }

  // ── PULSE Multi-Instrument Synthesizer ─────────────────────────────

  public playPulseInstrument(
    noteIndex: number,
    instrument: PulseInstrument = "kalimba",
    intensity = 0.85
  ): void {
    if (this.isMuted()) return;
    const ctx = this.unlock();
    if (!ctx) return;

    const idx = Math.max(0, Math.min(PULSE_NOTES_HZ.length - 1, Math.floor(noteIndex)));
    const freq = PULSE_NOTES_HZ[idx] ?? 440;
    const now = ctx.currentTime;
    const vol = Math.min(0.14, Math.max(0.03, intensity * 0.11));

    if (instrument === "kalimba") {
      // Warm wooden plucked fundamental + quick 3rd harmonic knock
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);

      const knock = ctx.createOscillator();
      const kGain = ctx.createGain();
      knock.type = "sine";
      knock.frequency.setValueAtTime(freq * 2.98, now);
      kGain.gain.setValueAtTime(vol * 0.28, now);
      kGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      knock.connect(kGain);
      kGain.connect(ctx.destination);
      knock.start(now);
      knock.stop(now + 0.08);
    } else if (instrument === "synth") {
      // Lush detuned dual-saw analog pad with warm low-pass envelope
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(Math.min(2600, freq * 4.5), now + 0.12);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.95);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(vol * 0.62, now + 0.06);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

      filter.connect(master);
      master.connect(ctx.destination);

      [-7, 7].forEach((cents) => {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(cents, now);
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + 1.08);
      });
    } else if (instrument === "bell") {
      // Crystalline FM Glass Bell
      const carrier = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const outGain = ctx.createGain();

      carrier.type = "sine";
      carrier.frequency.setValueAtTime(freq, now);
      mod.type = "sine";
      mod.frequency.setValueAtTime(freq * 2.756, now);

      modGain.gain.setValueAtTime(freq * 1.2, now);
      modGain.gain.exponentialRampToValueAtTime(1, now + 0.45);

      outGain.gain.setValueAtTime(0.0001, now);
      outGain.gain.linearRampToValueAtTime(vol * 0.85, now + 0.005);
      outGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(outGain);
      outGain.connect(ctx.destination);

      mod.start(now);
      carrier.start(now);
      mod.stop(now + 0.98);
      carrier.stop(now + 0.98);
    } else {
      // Lo-Fi Electric Rhodes Keys (warm sine + octave warmth + soft bell tine)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, now);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.22, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol * 0.95, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      osc1.connect(gain);
      osc2.connect(g2);
      g2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.88);
      osc2.stop(now + 0.88);
    }
  }

  public playPulseChord(instrument: PulseInstrument): void {
    [5, 7, 8, 10].forEach((n, i) => {
      window.setTimeout(() => {
        this.playPulseInstrument(n, instrument, 0.68);
      }, i * 32);
    });
  }

  public playPulseNote(normalizedY: number, intensity = 0.7, instrument: PulseInstrument = "kalimba"): void {
    const clamped = Math.max(0, Math.min(0.999, 1 - normalizedY));
    const idx = Math.floor(clamped * PULSE_NOTES_HZ.length);
    this.playPulseInstrument(idx, instrument, intensity);
  }

  public playCadenceHit(tier: "perfect" | "clean", streak: number): void {
    if (this.isMuted()) return;
    const ctx = this.unlock();
    if (!ctx) return;

    if (tier === "clean") {
      this.playSignalResolved(streak, false);
      return;
    }

    const now = ctx.currentTime;
    const idx = Math.min(PENTATONIC_D_MAJOR.length - 1, streak % PENTATONIC_D_MAJOR.length);
    const freq = PENTATONIC_D_MAJOR[idx] ?? 587.33;

    [1, 1.5].forEach((mult, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq * mult, now + i * 0.018);
      gain.gain.setValueAtTime(0.0001, now + i * 0.018);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.11 : 0.055, now + i * 0.018 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.018);
      osc.stop(now + 0.38);
    });
    this.vibrate(12);
  }
}

export const soundEngine = new SoundEngine();
