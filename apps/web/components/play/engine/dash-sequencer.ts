/**
 * Original procedural WebAudio music sequencer for Aura Dash.
 *
 * LICENSE & ORIGIN NOTICE:
 * 100% original copyright-free synthesized audio generated in real time via WebAudio
 * oscillators, filters, envelopes, and noise buffers. Zero third-party recordings,
 * zero external MP3/OGG sample assets, zero licensing ambiguity.
 */

export type DashSectionKind = "intro" | "build" | "drop" | "break" | "climax";

export type DashLeadTimbre =
  | "pluck"
  | "bright-saw"
  | "fm-bell"
  | "hollow-pad"
  | "saw-arp"
  | "square-arp"
  | "warm-sine"
  | "heavy-bass"
  | "supersaw";

export type DashSongId =
  | "dawn"
  | "horizon"
  | "prism"
  | "inversion"
  | "neon_grid"
  | "velocity"
  | "deep_current"
  | "forge"
  | "apex"
  | "aura_core"
  | "endless";

export interface DashSongSpec {
  id: DashSongId;
  title: string;
  bpm: number;
  stepsPerBeat: 4;
  scaleName: string;
  mood: string;
  timbre: DashLeadTimbre;
  bassCutoffHz: number;
  /** 32-step (2 bars of 16th notes) MIDI patterns; null = rest */
  bassPattern: readonly (number | null)[];
  arpPattern: readonly (number | null)[];
  leadPattern: readonly (number | null)[];
  /** 2 bar-level pad chords (each an array of MIDI notes) */
  padChords: readonly [readonly number[], readonly number[]];
  /** Drum velocities (0..1) across 32 16th-note steps */
  kickPattern: readonly number[];
  snarePattern: readonly number[];
  hatPattern: readonly number[];
}

export interface DashStemMix {
  kick: number;
  snare: number;
  hat: number;
  bass: number;
  arp: number;
  lead: number;
  pad: number;
  energy: number;
}

const _ = null;

/** Standard 4-on-the-floor kick & backbeat patterns (32 steps = 2 bars of 16th notes). */
const KICK_FOUR_FLOOR: readonly number[] = [
  1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0,
  1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0.55, 0,
];

const KICK_DRIVING: readonly number[] = [
  1, 0, 0, 0, 1, 0, 0.35, 0, 1, 0, 0, 0, 1, 0, 0, 0.4,
  1, 0, 0, 0, 1, 0, 0.35, 0, 1, 0, 0, 0, 1, 0.45, 0.65, 0,
];

const KICK_DOUBLE_APEX: readonly number[] = [
  1, 0, 0.72, 0, 1, 0, 0, 0, 1, 0, 0.72, 0, 1, 0, 0.55, 0,
  1, 0, 0.72, 0, 1, 0, 0, 0, 1, 0, 0.78, 0, 1, 0.65, 0.8, 0.5,
];

const SNARE_BACKBEAT: readonly number[] = [
  0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 0, 0, 0.92, 0, 0, 0,
  0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 0, 0, 0.95, 0, 0.45, 0.65,
];

const SNARE_INDUSTRIAL: readonly number[] = [
  0, 0, 0, 0, 1, 0, 0.25, 0, 0, 0, 0, 0, 1, 0, 0, 0.3,
  0, 0, 0, 0, 1, 0, 0.25, 0, 0, 0, 0.4, 0, 1, 0.45, 0.7, 0.85,
];

const HAT_STEADY: readonly number[] = [
  0.35, 0, 0.65, 0, 0.35, 0, 0.7, 0, 0.35, 0, 0.65, 0, 0.35, 0, 0.75, 0,
  0.35, 0, 0.65, 0, 0.35, 0, 0.7, 0, 0.35, 0, 0.65, 0, 0.45, 0.65, 0.75, 0.45,
];

const HAT_OFFBEAT_SYNC: readonly number[] = [
  0.25, 0, 0.85, 0.35, 0.25, 0, 0.88, 0.3, 0.25, 0, 0.85, 0.35, 0.25, 0.45, 0.9, 0.4,
  0.25, 0, 0.85, 0.35, 0.25, 0, 0.88, 0.3, 0.25, 0.4, 0.85, 0.45, 0.3, 0.65, 0.92, 0.55,
];

const HAT_FAST_16TH: readonly number[] = [
  0.65, 0.32, 0.78, 0.35, 0.65, 0.32, 0.82, 0.38, 0.65, 0.32, 0.78, 0.35, 0.65, 0.4, 0.88, 0.48,
  0.65, 0.32, 0.78, 0.35, 0.65, 0.32, 0.82, 0.38, 0.65, 0.38, 0.8, 0.42, 0.7, 0.58, 0.92, 0.65,
];

export const DASH_SONGS: Record<DashSongId, DashSongSpec> = {
  // 01 Dawn — 118 BPM, D major pentatonic: Warm synthwave pluck + steady kick-snare
  dawn: {
    id: "dawn",
    title: "Dawn Overclock",
    bpm: 118,
    stepsPerBeat: 4,
    scaleName: "D major pentatonic",
    mood: "Warm synthwave pluck + steady kick-snare",
    timbre: "pluck",
    bassCutoffHz: 620,
    bassPattern: [
      38, _, 38, _, 38, _, 50, _, 45, _, 45, _, 45, _, 47, _,
      42, _, 42, _, 42, _, 47, _, 40, _, 40, _, 45, _, 47, _,
    ],
    arpPattern: [
      62, 66, 69, 74, 62, 66, 69, 71, 69, 66, 64, 62, 66, 69, 74, _,
      62, 66, 69, 76, 74, 69, 66, 64, 66, 69, 71, 74, 76, 74, 69, 66,
    ],
    leadPattern: [
      74, _, _, 76, 78, _, 74, _, 69, _, _, _, _, 71, 74, _,
      76, _, 78, _, 81, _, 78, _, 74, _, _, 71, 69, _, _, _,
    ],
    padChords: [
      [50, 54, 57, 62],
      [47, 54, 59, 64],
    ],
    kickPattern: KICK_FOUR_FLOOR,
    snarePattern: SNARE_BACKBEAT,
    hatPattern: HAT_STEADY,
  },

  // 02 Horizon — 124 BPM, G Mixolydian: Driving bassline + bright saw lead
  horizon: {
    id: "horizon",
    title: "Blue Horizon",
    bpm: 124,
    stepsPerBeat: 4,
    scaleName: "G Mixolydian",
    mood: "Driving bassline + bright saw lead",
    timbre: "bright-saw",
    bassCutoffHz: 780,
    bassPattern: [
      43, 43, _, 43, 55, 43, 43, _, 41, 41, _, 41, 53, 41, 41, _,
      48, 48, _, 48, 60, 48, 48, _, 50, 50, _, 48, 47, _, 45, _,
    ],
    arpPattern: [
      67, 71, 74, 77, 74, 71, 67, 74, 65, 69, 72, 77, 72, 69, 65, 72,
      72, 76, 79, 81, 79, 76, 72, 79, 74, 77, 79, 83, 79, 77, 74, 71,
    ],
    leadPattern: [
      79, _, 77, _, 74, _, _, 72, 74, _, 77, _, 79, _, _, _,
      83, _, 81, _, 79, _, 77, _, 74, _, 72, _, 71, _, 74, _,
    ],
    padChords: [
      [55, 59, 62, 65],
      [53, 57, 60, 65],
    ],
    kickPattern: KICK_DRIVING,
    snarePattern: SNARE_BACKBEAT,
    hatPattern: HAT_STEADY,
  },

  // 03 Prism — 128 BPM, C Lydian: Plucky arps + FM bells
  prism: {
    id: "prism",
    title: "Refraction Prism",
    bpm: 128,
    stepsPerBeat: 4,
    scaleName: "C Lydian",
    mood: "Plucky arps + FM bells",
    timbre: "fm-bell",
    bassCutoffHz: 700,
    bassPattern: [
      36, _, 48, _, 36, _, 48, 36, 38, _, 50, _, 38, _, 50, 38,
      42, _, 54, _, 42, _, 54, 42, 43, _, 55, _, 47, _, 43, _,
    ],
    arpPattern: [
      60, 64, 67, 72, 78, 72, 67, 64, 62, 66, 69, 74, 79, 74, 69, 66,
      66, 71, 74, 78, 83, 78, 74, 71, 67, 71, 74, 79, 84, 79, 74, 71,
    ],
    leadPattern: [
      84, _, _, 79, _, 78, _, 76, 74, _, _, _, 71, _, 72, _,
      78, _, _, 79, _, 83, _, _, 84, _, 79, _, 74, _, _, _,
    ],
    padChords: [
      [48, 52, 55, 60, 66],
      [50, 54, 59, 62, 67],
    ],
    kickPattern: KICK_FOUR_FLOOR,
    snarePattern: SNARE_BACKBEAT,
    hatPattern: HAT_OFFBEAT_SYNC,
  },

  // 04 Inversion — 132 BPM, A minor: Syncopated offbeat hats + hollow pad
  inversion: {
    id: "inversion",
    title: "Phase Inversion",
    bpm: 132,
    stepsPerBeat: 4,
    scaleName: "A minor",
    mood: "Syncopated offbeat hats + hollow pad",
    timbre: "hollow-pad",
    bassCutoffHz: 680,
    bassPattern: [
      45, _, 45, 57, _, 45, 45, _, 41, _, 41, 53, _, 41, 41, _,
      43, _, 43, 55, _, 43, 43, _, 40, _, 40, 52, _, 43, 40, _,
    ],
    arpPattern: [
      69, 72, 76, 81, 76, 72, 69, _, 65, 69, 72, 77, 72, 69, 65, _,
      67, 71, 74, 79, 74, 71, 67, _, 64, 67, 71, 76, 79, 76, 71, 67,
    ],
    leadPattern: [
      81, _, _, 79, 76, _, 72, _, 77, _, _, 76, 74, _, _, _,
      79, _, 76, _, 74, _, 71, _, 76, _, 72, _, 69, _, _, _,
    ],
    padChords: [
      [45, 52, 57, 60],
      [43, 50, 55, 59],
    ],
    kickPattern: KICK_DRIVING,
    snarePattern: SNARE_BACKBEAT,
    hatPattern: HAT_OFFBEAT_SYNC,
  },

  // 05 Neon Grid — 136 BPM, F minor: Retro outrun bass + saw arps
  neon_grid: {
    id: "neon_grid",
    title: "Neon Gridline",
    bpm: 136,
    stepsPerBeat: 4,
    scaleName: "F minor",
    mood: "Retro outrun bass + saw arps",
    timbre: "saw-arp",
    bassCutoffHz: 900,
    bassPattern: [
      41, 41, 53, 41, 41, 41, 53, 41, 37, 37, 49, 37, 37, 37, 49, 37,
      39, 39, 51, 39, 39, 39, 51, 39, 36, 36, 48, 36, 39, _, 43, _,
    ],
    arpPattern: [
      65, 68, 72, 77, 72, 68, 65, 72, 61, 65, 68, 73, 68, 65, 61, 68,
      63, 67, 70, 75, 70, 67, 63, 70, 60, 63, 67, 72, 75, 72, 67, 63,
    ],
    leadPattern: [
      77, _, 80, _, 79, _, 75, _, 77, _, _, 72, 73, _, 72, _,
      75, _, 79, _, 80, _, 75, _, 72, _, 70, _, 68, _, 67, _,
    ],
    padChords: [
      [53, 56, 60, 65],
      [51, 55, 58, 63],
    ],
    kickPattern: KICK_DRIVING,
    snarePattern: SNARE_BACKBEAT,
    hatPattern: HAT_FAST_16TH,
  },

  // 06 Velocity — 140 BPM, E minor: Fast 16th arps + tight drum punch
  velocity: {
    id: "velocity",
    title: "Mach Velocity",
    bpm: 140,
    stepsPerBeat: 4,
    scaleName: "E minor",
    mood: "Fast 16th arps + tight drum punch",
    timbre: "square-arp",
    bassCutoffHz: 940,
    bassPattern: [
      40, _, 52, 40, 40, _, 52, 40, 36, _, 48, 36, 36, _, 48, 36,
      38, _, 50, 38, 38, _, 50, 38, 35, _, 47, 35, 38, 38, 47, _,
    ],
    arpPattern: [
      64, 67, 71, 76, 79, 76, 71, 67, 60, 64, 67, 72, 76, 72, 67, 64,
      62, 66, 69, 74, 78, 74, 69, 66, 59, 64, 66, 71, 74, 71, 66, 64,
    ],
    leadPattern: [
      83, _, 79, _, 76, 79, 83, _, 84, _, 83, _, 79, _, _, _,
      86, _, 83, _, 81, _, 78, _, 79, _, 76, _, 74, _, 71, _,
    ],
    padChords: [
      [52, 55, 59, 64],
      [50, 54, 57, 62],
    ],
    kickPattern: KICK_DRIVING,
    snarePattern: SNARE_BACKBEAT,
    hatPattern: HAT_FAST_16TH,
  },

  // 07 Deep Current — 140 BPM, C Dorian: Warm underwater sub + bell pluck
  deep_current: {
    id: "deep_current",
    title: "Abyssal Current",
    bpm: 140,
    stepsPerBeat: 4,
    scaleName: "C Dorian",
    mood: "Warm underwater sub + bell pluck",
    timbre: "warm-sine",
    bassCutoffHz: 460,
    bassPattern: [
      36, _, _, 36, _, 48, 36, _, 34, _, _, 34, _, 46, 34, _,
      41, _, _, 41, _, 53, 41, _, 43, _, _, 43, 41, _, 39, _,
    ],
    arpPattern: [
      60, 63, 67, 70, 72, 70, 67, 63, 58, 62, 65, 69, 74, 69, 65, 62,
      65, 69, 72, 75, 77, 75, 72, 69, 67, 70, 74, 77, 79, 77, 74, 70,
    ],
    leadPattern: [
      72, _, _, 75, _, 79, _, 74, 70, _, _, _, 69, _, 70, _,
      77, _, _, 75, _, 72, _, _, 74, _, 70, _, 67, _, _, _,
    ],
    padChords: [
      [48, 55, 58, 63],
      [46, 53, 57, 62],
    ],
    kickPattern: KICK_FOUR_FLOOR,
    snarePattern: SNARE_BACKBEAT,
    hatPattern: HAT_OFFBEAT_SYNC,
  },

  // 08 Forge — 146 BPM, D Phrygian: Heavy distorted bass + industrial snare
  forge: {
    id: "forge",
    title: "Titanium Forge",
    bpm: 146,
    stepsPerBeat: 4,
    scaleName: "D Phrygian",
    mood: "Heavy distorted bass + industrial snare",
    timbre: "heavy-bass",
    bassCutoffHz: 1120,
    bassPattern: [
      38, 38, _, 39, 38, _, 50, 39, 38, 38, _, 39, 38, _, 41, 39,
      34, 34, _, 38, 34, _, 46, 38, 36, 36, 39, _, 38, _, 36, _,
    ],
    arpPattern: [
      62, 63, 67, 69, 74, 69, 67, 63, 62, 63, 67, 70, 74, 70, 67, 63,
      58, 62, 65, 70, 74, 70, 65, 62, 60, 63, 67, 72, 75, 72, 67, 63,
    ],
    leadPattern: [
      74, _, 75, _, 74, _, 70, _, 69, _, _, 70, 74, _, 75, _,
      79, _, 77, _, 75, _, 74, _, 72, _, 70, _, 69, _, 63, _,
    ],
    padChords: [
      [50, 51, 57, 62],
      [46, 51, 55, 60],
    ],
    kickPattern: KICK_DOUBLE_APEX,
    snarePattern: SNARE_INDUSTRIAL,
    hatPattern: HAT_FAST_16TH,
  },

  // 09 APEX — 152 BPM (synced to APEX stage grid), A harmonic minor: Relentless supersaw + double kicks
  apex: {
    id: "apex",
    title: "Apex Overdrive",
    bpm: 152,
    stepsPerBeat: 4,
    scaleName: "A harmonic minor",
    mood: "Relentless supersaw + fast double kicks",
    timbre: "supersaw",
    bassCutoffHz: 1180,
    bassPattern: [
      33, 33, 45, 33, 33, 33, 45, 33, 41, 41, 53, 41, 41, 41, 53, 41,
      38, 38, 50, 38, 40, 40, 52, 40, 44, 44, 56, 44, 40, _, 44, _,
    ],
    arpPattern: [
      69, 72, 76, 80, 81, 80, 76, 72, 65, 69, 72, 77, 81, 77, 72, 69,
      62, 65, 69, 74, 77, 74, 69, 65, 64, 68, 71, 76, 80, 76, 71, 68,
    ],
    leadPattern: [
      81, _, 80, _, 81, _, 84, _, 83, _, 81, _, 77, _, _, _,
      86, _, 84, _, 83, _, 80, _, 81, _, 76, _, 80, _, 83, _,
    ],
    padChords: [
      [45, 52, 57, 60, 64],
      [41, 50, 56, 62, 68],
    ],
    kickPattern: KICK_DOUBLE_APEX,
    snarePattern: SNARE_INDUSTRIAL,
    hatPattern: HAT_FAST_16TH,
  },

  // 10 Aura Core — 152 BPM, Key-modulating remix (Dawn D-maj motif -> Neon F-min motif)
  aura_core: {
    id: "aura_core",
    title: "Aura Core Remix",
    bpm: 152,
    stepsPerBeat: 4,
    scaleName: "Key-modulating remix",
    mood: "Callbacks to Stage 01 & 05 motifs + soaring lead",
    timbre: "supersaw",
    bassCutoffHz: 1080,
    bassPattern: [
      38, 38, 50, 38, 45, 45, 57, 45, 42, 42, 54, 42, 40, 40, 52, 40,
      41, 41, 53, 41, 37, 37, 49, 37, 39, 39, 51, 39, 36, 36, 48, 40,
    ],
    arpPattern: [
      62, 66, 69, 74, 78, 74, 69, 66, 66, 69, 71, 74, 78, 74, 71, 69,
      65, 68, 72, 77, 80, 77, 72, 68, 63, 67, 70, 75, 79, 75, 70, 67,
    ],
    leadPattern: [
      74, _, 76, 78, _, 81, _, 78, 74, _, 71, _, 74, _, _, _,
      77, _, 80, _, 79, _, 75, _, 77, _, 79, _, 80, _, 84, _,
    ],
    padChords: [
      [50, 54, 57, 62],
      [53, 56, 60, 65],
    ],
    kickPattern: KICK_DOUBLE_APEX,
    snarePattern: SNARE_BACKBEAT,
    hatPattern: HAT_FAST_16TH,
  },

  // Endless Odyssey — 138 BPM, D minor arcade runner groove
  endless: {
    id: "endless",
    title: "Infinite Pulse",
    bpm: 138,
    stepsPerBeat: 4,
    scaleName: "D minor arcade",
    mood: "Continuous high-momentum runner synth groove",
    timbre: "saw-arp",
    bassCutoffHz: 860,
    bassPattern: [
      38, 38, _, 38, 50, 38, _, 38, 34, 34, _, 34, 46, 34, _, 34,
      36, 36, _, 36, 48, 36, _, 36, 41, 41, _, 43, 45, _, 43, _,
    ],
    arpPattern: [
      62, 65, 69, 74, 69, 65, 62, 69, 58, 62, 65, 70, 65, 62, 58, 65,
      60, 64, 67, 72, 67, 64, 60, 67, 65, 69, 72, 74, 72, 69, 65, 62,
    ],
    leadPattern: [
      74, _, 77, _, 81, _, 79, _, 74, _, 72, _, 70, _, _, _,
      72, _, 76, _, 79, _, 77, _, 74, _, 72, _, 69, _, _, _,
    ],
    padChords: [
      [50, 53, 57, 62],
      [48, 52, 55, 60],
    ],
    kickPattern: KICK_DRIVING,
    snarePattern: SNARE_BACKBEAT,
    hatPattern: HAT_FAST_16TH,
  },
};

const SONG_ALIAS_MAP: Record<string, DashSongId> = {
  dawn: "dawn",
  horizon: "horizon",
  prism: "prism",
  inversion: "inversion",
  neon_grid: "neon_grid",
  "neon-grid": "neon_grid",
  velocity: "velocity",
  deep_current: "deep_current",
  "deep-current": "deep_current",
  forge: "forge",
  apex: "apex",
  aura_core: "aura_core",
  "aura-core": "aura_core",
  endless: "endless",
};

/** Resolve any Dash stage id to its canonical DashSongSpec. */
export function getDashSongSpec(songId: string): DashSongSpec {
  const key = SONG_ALIAS_MAP[songId] ?? "dawn";
  return DASH_SONGS[key];
}

/** Convert a MIDI note number to frequency in Hz (A4 = 440Hz). */
export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Map a stage script `musicCue` label (e.g. "intro-pluck", "break-orbs", "climax-vel") to a stem arrangement section. */
export function inferSectionKindFromCue(cue?: string): DashSectionKind {
  if (!cue) return "drop";
  const lower = cue.toLowerCase();
  if (lower.startsWith("intro")) return "intro";
  if (lower.includes("breather") || lower.startsWith("break")) return "break";
  if (lower.startsWith("climax") || lower.includes("finale")) return "climax";
  if (lower.startsWith("drop") || lower.startsWith("ball")) return "drop";
  if (
    lower.startsWith("build") ||
    lower.startsWith("ship") ||
    lower.startsWith("shift")
  ) {
    return "build";
  }
  return "drop";
}

/** Fallback musical energy curve by completion percentage for stages without explicit musicCues. */
export function inferSectionKindFromProgress(progressPct: number): DashSectionKind {
  if (progressPct < 15) return "intro";
  if (progressPct < 38) return "build";
  if (progressPct < 68) return "drop";
  if (progressPct < 80) return "break";
  return "climax";
}

const SECTION_STEM_MIX: Record<DashSectionKind, DashStemMix> = {
  intro: { kick: 0.72, snare: 0, hat: 0.45, bass: 0.7, arp: 0.65, lead: 0, pad: 0.85, energy: 0.55 },
  build: { kick: 0.88, snare: 0.6, hat: 0.82, bass: 0.88, arp: 0.88, lead: 0.62, pad: 0.7, energy: 0.8 },
  drop: { kick: 1.0, snare: 1.0, hat: 0.95, bass: 1.0, arp: 0.92, lead: 1.0, pad: 0.75, energy: 1.0 },
  break: { kick: 0.35, snare: 0, hat: 0.55, bass: 0.55, arp: 0.95, lead: 0.45, pad: 1.0, energy: 0.48 },
  climax: { kick: 1.0, snare: 1.0, hat: 1.0, bass: 1.0, arp: 1.0, lead: 1.08, pad: 0.9, energy: 1.08 },
};

/** Return normalized stem levels (0..1.08) for the active musical arrangement section. */
export function getActiveStemsForSection(section: DashSectionKind): DashStemMix {
  return SECTION_STEM_MIX[section];
}

/**
 * Compute deterministic sequencer step index & sub-step phase from elapsed run time.
 * Used when Practice mode checkpoints respawn at `elapsedSeconds` so music locks cleanly to stage geometry.
 */
export function computeStepIndexAtOffset(
  offsetSec: number,
  bpm: number,
  stepsPerBeat = 4
): {
  stepDurationSec: number;
  stepIndex: number;
  beatPhase: number;
  nextStepDelaySec: number;
} {
  const safeBpm = Math.max(40, bpm || 120);
  const safeStepsPerBeat = Math.max(1, stepsPerBeat || 4);
  const safeOffset = Math.max(0, offsetSec || 0);
  const stepDurationSec = 60 / safeBpm / safeStepsPerBeat;
  const totalSteps = safeOffset / stepDurationSec;
  const currentFloored = Math.floor(totalSteps);
  const frac = totalSteps - currentFloored;
  const stepIndex = frac > 0.001 ? currentFloored + 1 : currentFloored;
  const nextStepDelaySec = frac > 0.001 ? (1 - frac) * stepDurationSec : 0;
  const beatPhase = (totalSteps % safeStepsPerBeat) / safeStepsPerBeat;
  return {
    stepDurationSec,
    stepIndex,
    beatPhase,
    nextStepDelaySec,
  };
}

// Per-AudioContext cached noise buffers for crisp snare & hi-hat percussion
const NOISE_BUFFER_CACHE = new WeakMap<AudioContext, AudioBuffer>();

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const existing = NOISE_BUFFER_CACHE.get(ctx);
  if (existing) return existing;
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.4));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    channel[i] = Math.random() * 2 - 1;
  }
  NOISE_BUFFER_CACHE.set(ctx, buffer);
  return buffer;
}

function scheduleKick(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  level: number,
  heavy: boolean
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = heavy ? "triangle" : "sine";
  osc.frequency.setValueAtTime(heavy ? 168 : 142, when);
  osc.frequency.exponentialRampToValueAtTime(44, when + 0.075);

  const peak = Math.min(0.45, 0.36 * level);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(peak, when + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.14);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + 0.155);
}

function scheduleSnare(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  level: number,
  industrial: boolean
): void {
  // Noise crack
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = "bandpass";
  hp.frequency.setValueAtTime(industrial ? 2600 : 1950, when);
  hp.Q.setValueAtTime(industrial ? 1.4 : 0.9, when);

  const noiseGain = ctx.createGain();
  const peak = Math.min(0.28, 0.21 * level);
  noiseGain.gain.setValueAtTime(peak, when);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, when + (industrial ? 0.13 : 0.095));

  src.connect(hp);
  hp.connect(noiseGain);
  noiseGain.connect(dest);
  src.start(when);
  src.stop(when + 0.14);

  // Snappy body
  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = "triangle";
  body.frequency.setValueAtTime(industrial ? 240 : 190, when);
  body.frequency.exponentialRampToValueAtTime(105, when + 0.045);
  bodyGain.gain.setValueAtTime(0.14 * level, when);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.065);
  body.connect(bodyGain);
  bodyGain.connect(dest);
  body.start(when);
  body.stop(when + 0.075);
}

function scheduleHat(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  level: number
): void {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.setValueAtTime(7200, when);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(Math.min(0.1, 0.075 * level), when);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.036);

  src.connect(hp);
  hp.connect(gain);
  gain.connect(dest);
  src.start(when);
  src.stop(when + 0.045);
}

function scheduleBass(
  ctx: AudioContext,
  dest: AudioNode,
  midi: number,
  when: number,
  stepSec: number,
  level: number,
  cutoffHz: number,
  timbre: DashLeadTimbre
): void {
  const hz = midiToHz(midi);
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type =
    timbre === "warm-sine"
      ? "triangle"
      : timbre === "heavy-bass"
        ? "sawtooth"
        : "sawtooth";
  osc.frequency.setValueAtTime(hz, when);

  filter.type = "lowpass";
  filter.Q.setValueAtTime(timbre === "heavy-bass" ? 3.2 : 1.6, when);
  filter.frequency.setValueAtTime(cutoffHz * 1.45, when);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(110, cutoffHz * 0.42),
    when + stepSec * 1.45
  );

  const dur = stepSec * 1.55;
  const peak = Math.min(0.24, 0.19 * level);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(peak, when + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.02);
}

function scheduleArp(
  ctx: AudioContext,
  dest: AudioNode,
  midi: number,
  when: number,
  stepSec: number,
  level: number,
  timbre: DashLeadTimbre
): void {
  const hz = midiToHz(midi);
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type =
    timbre === "square-arp"
      ? "square"
      : timbre === "warm-sine"
        ? "sine"
        : "triangle";
  osc.frequency.setValueAtTime(hz, when);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(timbre === "warm-sine" ? 1800 : 3200, when);
  filter.frequency.exponentialRampToValueAtTime(950, when + stepSec * 0.88);

  const dur = stepSec * 0.92;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(0.082 * level, when + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.015);
}

function scheduleLead(
  ctx: AudioContext,
  dest: AudioNode,
  midi: number,
  when: number,
  stepSec: number,
  level: number,
  timbre: DashLeadTimbre
): void {
  const hz = midiToHz(midi);
  const dur = stepSec * 2.1;

  if (timbre === "fm-bell") {
    // 2-op FM crystalline bell
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const carrier = ctx.createOscillator();
    const env = ctx.createGain();

    mod.type = "sine";
    mod.frequency.setValueAtTime(hz * 2.5, when);
    modGain.gain.setValueAtTime(hz * 0.9, when);
    modGain.gain.exponentialRampToValueAtTime(1, when + dur * 0.7);

    carrier.type = "sine";
    carrier.frequency.setValueAtTime(hz, when);

    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(0.11 * level, when + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(dest);

    mod.start(when);
    carrier.start(when);
    mod.stop(when + dur + 0.02);
    carrier.stop(when + dur + 0.02);
    return;
  }

  if (timbre === "supersaw") {
    // Dual detuned supersaw lead (+/- 9 cents)
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    oscA.type = "sawtooth";
    oscB.type = "sawtooth";
    oscA.frequency.setValueAtTime(hz, when);
    oscB.frequency.setValueAtTime(hz, when);
    oscA.detune.setValueAtTime(-9, when);
    oscB.detune.setValueAtTime(9, when);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(4200, when);
    filter.frequency.exponentialRampToValueAtTime(1400, when + dur);

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(0.075 * level, when + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    oscA.start(when);
    oscB.start(when);
    oscA.stop(when + dur + 0.02);
    oscB.stop(when + dur + 0.02);
    return;
  }

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type =
    timbre === "warm-sine"
      ? "sine"
      : timbre === "hollow-pad" || timbre === "square-arp"
        ? "square"
        : timbre === "pluck"
          ? "triangle"
          : "sawtooth";
  osc.frequency.setValueAtTime(hz, when);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(timbre === "hollow-pad" ? 1650 : 3400, when);
  filter.frequency.exponentialRampToValueAtTime(900, when + dur * 0.9);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(0.095 * level, when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(when);
  osc.stop(when + dur + 0.02);
}

function schedulePadChord(
  ctx: AudioContext,
  dest: AudioNode,
  chord: readonly number[],
  when: number,
  barSec: number,
  level: number
): void {
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1250, when);

  const gain = ctx.createGain();
  const perNoteGain = Math.min(0.036, (0.09 * level) / Math.max(1, chord.length));
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(perNoteGain, when + barSec * 0.14);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + barSec * 0.98);

  filter.connect(gain);
  gain.connect(dest);

  for (const midi of chord) {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(midiToHz(midi), when);
    osc.connect(filter);
    osc.start(when);
    osc.stop(when + barSec);
  }
}

/**
 * Schedule one 16th-note step of a Dash song onto the WebAudio timeline.
 */
export function scheduleDashStep(
  ctx: AudioContext,
  musicDest: AudioNode,
  song: DashSongSpec,
  stepIndex: number,
  when: number,
  section: DashSectionKind,
  effectiveBpm?: number
): void {
  const patternLen = song.bassPattern.length;
  const idx = ((stepIndex % patternLen) + patternLen) % patternLen;
  const bpm = Math.max(40, effectiveBpm ?? song.bpm);
  const stepSec = 60 / bpm / song.stepsPerBeat;
  const stems = getActiveStemsForSection(section);

  const kickVel = (song.kickPattern[idx] ?? 0) * stems.kick;
  if (kickVel > 0.05) {
    scheduleKick(
      ctx,
      musicDest,
      when,
      kickVel,
      song.timbre === "heavy-bass" || song.timbre === "supersaw"
    );
  }

  const snareVel = (song.snarePattern[idx] ?? 0) * stems.snare;
  if (snareVel > 0.05) {
    scheduleSnare(
      ctx,
      musicDest,
      when,
      snareVel,
      song.timbre === "heavy-bass" || song.id === "apex"
    );
  }

  const hatVel = (song.hatPattern[idx] ?? 0) * stems.hat;
  if (hatVel > 0.05) {
    scheduleHat(ctx, musicDest, when, hatVel);
  }

  const bassMidi = song.bassPattern[idx];
  if (bassMidi !== null && bassMidi !== undefined && stems.bass > 0.05) {
    scheduleBass(
      ctx,
      musicDest,
      bassMidi,
      when,
      stepSec,
      stems.bass,
      song.bassCutoffHz * (0.75 + 0.35 * stems.energy),
      song.timbre
    );
  }

  const arpMidi = song.arpPattern[idx];
  if (arpMidi !== null && arpMidi !== undefined && stems.arp > 0.05) {
    scheduleArp(
      ctx,
      musicDest,
      arpMidi,
      when,
      stepSec,
      stems.arp,
      song.timbre
    );
  }

  const leadMidi = song.leadPattern[idx];
  if (leadMidi !== null && leadMidi !== undefined && stems.lead > 0.05) {
    scheduleLead(
      ctx,
      musicDest,
      leadMidi,
      when,
      stepSec,
      stems.lead,
      song.timbre
    );
  }

  // Trigger sustaining harmonic pad chord on the downbeat of each 16-step bar
  if (idx % 16 === 0 && stems.pad > 0.05) {
    const chord = idx === 0 ? song.padChords[0] : song.padChords[1];
    schedulePadChord(ctx, musicDest, chord, when, stepSec * 16, stems.pad);
  }
}
