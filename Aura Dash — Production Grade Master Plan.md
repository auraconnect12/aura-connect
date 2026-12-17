# Aura Dash — Production Grade Master Plan

Dec 16, 2026 · @Zain

Yeh document Aura Dash ko MVP se production-grade, asli Geometry Dash jaisi vibe wala game banane ka poora plan hai; isay seedha kisi AI coding agent ko do aur woh bina kuch pooche kaam shuru kar sakta hai.

## 1. AI agent ke liye hidayat (sabse pehle yeh padho)

**Goal:** Aura Dash ko 5 chhoti stages wale demo se 10 lambi, alag-alag vibe wali stages + Endless + Daily wale full game mein badalna. Har stage 90–130 second ki ho, har stage ka apna background theme, apna music (BPM), apna naya mechanic ho, aur dialog ke andar stages slider (carousel) mein dikhein.

**Kahan kaam karna hai** (repo: `aura-main`, app: `apps/web`):

- `components/play/games/dash/dash-engine.ts` (870 lines): physics, collision, status, endless streaming.
- `components/play/games/dash/dash-levels.ts` (864 lines): object types, `LevelBuilder`, set-piece functions, `DASH_STAGES`.
- `components/play/games/dash/dash-renderer.ts` (874 lines): saari canvas drawing.
- `components/play/games/dash/dash-game.tsx` (649 lines): HUD, ready dialog, victory card, score submit.
- `components/play/engine/sound-engine.ts`, `canvas-utils.ts`, `prng.ts`: audio, DPR resize, seeded RNG.
- `app/api/play/scores/route.ts` aur `packages/db`: leaderboard.

**Code likhne se pehle:** repo ki `AGENTS.md` kehti hai ke yeh Next.js 16.4 hai aur purane Next.js jaisa nahi; `node_modules/next/dist/docs/` mein relevant guide pehle padho. React 19.3, `framer-motion` 14 aur `embla-carousel-react` pehle se installed hain. `@workspace/ui` mein `carousel`, `slider`, `dialog`, `progress`, `tabs` components maujood hain; naya UI inhi se banao.

**Non-negotiable rules**

1. Asli Geometry Dash ke levels, gaane, icons, naam ya artwork copy nahi karne. Sirf mechanics ki inspiration lo; level layouts, music, art, naam sab original hon.
2. Engine fixed 240 Hz sub-step aur deterministic rahe. Render loop mid-range phone par 60 fps de.
3. Har stage ek automated bot se "beatable" verify ho (section 10). Bina verification ke koi stage merge nahi hogi.
4. Light aur dark (`obsidian`) dono themes support hon. Player hamesha clearly visible ho.
5. `DashEngine` ka public API (constructor callback, `silent` option, `selectStage`, `pressJump`, `releaseJump`) na toote, taake Relay/Cadence aur leaderboard chalte rahein.
6. Code comments aur identifiers English mein hon.
7. Har phase ke baad `pnpm typecheck` aur `pnpm lint` pass hon.

**Faislay jo is plan mein pehle se le liye gaye hain** (agent inhe dobara na poochhe):

- 10 main stages, 3 "worlds" mein; saath mein Endless Odyssey aur Daily Challenge.
- Normal speed GD ke barabar: 10.386 tiles/sec (`457 px/s`, `TILE_SIZE = 44`). Stage ki mushkil level design se aati hai, `baseSpeed` badha kar nahi.
- Naye vehicles: Ball, UFO, Wave (Phase 4), Robot (Phase 7). Cube aur Ship pehle se hain.
- Practice mode with checkpoints, 3 secret coins per stage, stars, aur local save-data v2.

**Done ki definition:** 10 stages bot se verify; har stage 90–130 s (Normal speed par); har stage ka alag background, palette aur music; slider dialog kaam kare (keyboard, swipe, mobile); 60 fps; typecheck + lint clean; section 10 ki QA checklist poori.

## 2. Maujooda MVP ka audit (zip ke code se naapa gaya)

Paanchon stages milakar sirf 4 minute 21 second ki hain (Normal speed par), isiliye banda 5 minute mein sab clear kar leta hai; aur speed portals ke saath yeh waqt aur kam ho jata hai. Neeche ke numbers `DASH_STAGES` ko run karke nikaale gaye hain.

| Stage | Difficulty | Columns | Objects | Waqt @1x (sec) | Base speed (px/s) |
| --- | --- | --- | --- | --- | --- |
| 01 DAWN | Easy | 436 | 110 | 43.8 | 438 |
| 02 HORIZON | Normal | 463 | 143 | 44.1 | 462 |
| 03 INVERSION | Hard | 506 | 156 | 46.2 | 482 |
| 04 VELOCITY | Harder | 570 | 197 | 51.0 | 492 |
| 05 APEX | Insane | 859 | 242 | 75.6 | 500 |

Asli GD ke main levels 82–102 second ke hain, yani hamari har stage uski aadhi ya usse bhi chhoti hai.

**Jo achha hai aur rakhna hai:** fixed 240 Hz sub-stepping (`FIXED_DT`), jump buffer 0.14 s, orb buffer, hold-to-auto-hop, `silent` mode (headless bot ke kaam aayega), seeded RNG (`createSeededRng`), DPR-aware canvas, Endless ka bag-based non-repeating deck.

**Masle aur unka fix**

| Masla | Abhi code mein kya hai | Fix |
| --- | --- | --- |
| Stage bohat chhoti | 44–76 s, total 4:21 | 90–130 s har stage, 10 stages (section 5) |
| "Bade footprints" | Set-piece functions 40–60 columns lamba (jaise `addGroundWarmup` return karta hai `c + 47`), beech mein lambe khaali raaste | 8–24 column ke chhote patterns, beat-grid par, aur zyada variety (section 5, 7) |
| Repetition | Sirf \~11 set-piece functions, `speedMult` se scale karke har stage mein dobara istemaal | 60+ unique patterns ki library + har stage ke apne signature patterns |
| Kam elements | 16 object types, sirf 2 vehicles (cube, ship) | Ball, UFO, Wave, Robot, naye orbs/pads, moving hazards, decorations (section 6) |
| Speeds GD jaisi nahi | 1.25×, 1.40×, 1.52×; base speed har stage ki alag (438–500) | GD ke 0.807 / 1.0 / 1.243 / 1.502 / 1.849; base sab ki 457 px/s (section 4) |
| Background ek jaisa | Ek hi renderer, sirf 5 colour palettes badalte hain | Har stage ka apna layered theme, apni shapes, apne effects (section 8) |
| Music ek jaisa | `startDashBeat(bpm)` procedural beat, koi melody/section nahi | Stage-wise music tracks, beat-synced visuals (section 9) |
| Level data code mein bana hua | `STAGE_DEFS` module load par builders chalata hai; koi schema ya validation nahi | Data-driven pattern + phrase system, build-time validation (section 5) |
| Stage select simple grid | `ready` card mein 6 buttons ki 2-column grid | Dialog ke andar embla carousel slider, har slide ek stage (section 5, 9) |
| Practice / coins / stars nahi | Sirf `localStorage` mein `aura_dash_best_<id>` | Practice mode, coins, stars, save-data v2 (section 9) |
| Leaderboard hack | Dash score `game: "relay"` ke naam se jata hai; API sirf `relay`/`cadence` allow karta hai; score client par bharosa | `dash` ko valid game banao, stage/mode alag, basic server-side sanity check (section 9) |

## 3. Geometry Dash research: asli GD ko GD kya banata hai

GD ki asli taqat teen cheezein hain: har level ek naya mechanic sikhata hai, saari timing music ki beat par chalti hai, aur level lamba (\~90 s) hone ke bawajood fair rehta hai. Neeche wahi cheezein hain jo hum original tareeqe se apnayenge ([Main Levels](https://geometry-dash.fandom.com/wiki/Main_Levels), [Portals](https://geometry-dash.fandom.com/wiki/Portals) wiki se).

**1. Lambai aur pacing.** GD ke pehle 22 main levels 82 se 102 second ke hain (jaise Stereo Madness 89 s, Polargeist 93 s, Blast Processing 102 s). Matlab ek "level" ka matlab hai \~1.5 minute ka ek poora safar, 20 second ka tukda nahi.

**2. Har level ek naya mechanic introduce karta hai.** Order kuch aisa hai: Ship → Jump pads → Yellow orbs → Gravity portal → Mirror portal → Ball → Saw-blade aur Size portal → UFO → Speed portals → Dual portal → Wave → Robot → Teleport portals → Spider → Swing. Hamari 10 stages ka curriculum isi tarah banega (section 5).

**3. Game modes (vehicles).** Cube (chhoti jumps), Ship (hold = upar, chhodo = neeche), Ball (tap = gravity flip), UFO (har tap par chhota hop, hawa mein bhi), Wave (diagonal up/down, 45°), Robot (hold karke variable jump), Spider (tap par nearest surface par teleport), Swing (gravity gradually flip). Hum pehle Cube, Ship, Ball, UFO, Wave, phir Robot lenge.

**4. Speed portals.** GD mein 5 speeds hain (grid units per second):

| Speed | Multiplier | Units/sec |
| --- | --- | --- |
| Slow | 0.807× | 8.372 |
| Normal | 1.0× | 10.386 |
| Fast | 1.243× | 12.914 |
| Very fast | 1.502× | 15.6 |
| Extremely fast | 1.849× | 19.2 |

**5. Doosre portals aur elements.** Gravity, Mirror (screen direction ulta), Size (mini), Dual (do icons ek saath), Teleport. Saath mein jump pads (yellow/pink/red/blue), jump orbs (yellow/pink/red/blue/green/black), saw-blades, fading/fake blocks, slopes, moving aur rotating decorations.

**6. Music-sync.** Obstacles gaane ki beat par rakhe jaate hain aur background pulse karta hai. Isi liye GD "rhythm" game kehlata hai.

**7. Fairness features.** Practice mode (checkpoints), attempt counter, % progress, 3 secret coins per level, difficulty "faces", aur sab se zaroori: obstacles ke beech reaction ke liye jagah.

**8. Visual identity.** Chunky outlined blocks, glow, pulsing background, har section ka naya colour (colour triggers), parallax layers, ground line ka alag style, aur bohat saari decoration.

**Hum kya copy NAHI karenge:** GD ke asli level layouts, gaane (Stereo Madness waghera), unke icons, naam aur artwork. Aura Dash ki apni identity rahegi: clean, architectural, "aura" glow wali; sab music aur art original.

**Hamare liye sabaq (short):** (a) stage 90–130 s ho; (b) har stage mein ek naya cheez sikhao; (c) patterns beat par; (d) practice mode do; (e) mushkil timing se nahi, design ki variety se banao.

## 4. Engine aur physics math

Physics ke maujooda constants GD jaise hi hain aur theek hain; badalna sirf speeds, naye vehicles, practice-mode snapshots aur performance mein hai. Neeche har number code ke constants se nikaala gaya hai, taake level designer sahi gap aur height rakh sake.

### 4.1 Constants (jo rehte hain)

| Constant | Value | Matlab |
| --- | --- | --- |
| `TILE_SIZE` | 44 px | 1 grid unit |
| `PLAYER_SIZE` | 40 px | cube ka size |
| `FIXED_DT` | 1/240 s | physics step |
| `GRAVITY` | 3850 px/s² | cube gravity |
| `JUMP_VELOCITY_MAG` | 865 px/s | normal jump |
| `PAD_VELOCITY_MAG` / `PAD_LOW_VELOCITY_MAG` | 1240 / 975 px/s | pad launches |
| `ORB_VELOCITY_MAG` / `ORB_SUPER_VELOCITY_MAG` / `ORB_FLIP_VELOCITY_MAG` | 855 / 1190 / 620 px/s | orb launches |
| `ORB_TRIGGER_RADIUS` | 59.4 px (1.35 tile) | orb activation range |
| `SHIP_GRAVITY` / `SHIP_THRUST` / `SHIP_MAX_VY` | 1520 / 3250 / 590 | ship physics |
| `CEILING_ROW` | 8.5 tiles (374 px) | floor se ceiling tak |
| **Naya:** `BASE_SPEED_PX` | 10.386 × 44 = **456.98 px/s** | har stage ki normal speed |

### 4.2 Level designer ke formulas

Jump ki hawai waqt aur unchai sirf `GRAVITY` aur `JUMP_VELOCITY_MAG` par depend karti hain, speed par nahi. Isliye speed badhne se jump ki **horizontal doori** badhti hai, aur gaps ko usi hisaab se scale karna padta hai.

```latex
h_{apex}=\frac{v^2}{2g}=97.2\,px=2.21\ tiles,\qquad t_{air}=\frac{2v}{g}=0.449\,s
```

```latex
D_{flat}=v_x\,t_{air}\ (v_x=BASE\_SPEED\cdot m),\qquad t_{reach}(H)=\frac{v-\sqrt{v^2-2gH}}{g},\qquad W_{land}(H)=t_{air}-2\,t_{reach}(H)
```

```latex
tiles\_per\_beat=\frac{10.386\cdot m\cdot 60}{BPM},\qquad bar=4\times tiles\_per\_beat,\qquad cols=duration_s\times 10.386
```

**Flat jump ki doori (tiles):**

| Speed | m | Flat jump D |
| --- | --- | --- |
| Slow | 0.807 | 3.77 |
| Normal | 1.0 | 4.67 |
| Fast | 1.243 | 5.80 |
| Very fast | 1.502 | 7.01 |
| Extremely fast | 1.849 | 8.63 |

**Platform par utarne ki window** (jitni der player platform ki unchai se upar rehta hai; yahi reaction aur timing ka asli margin hai):

| Platform unchai | Window (sec) | Normal par tiles | Fast (1.243) par tiles |
| --- | --- | --- | --- |
| 0.5 tile | 0.395 | 4.10 | 5.10 |
| 1 tile | 0.332 | 3.45 | 4.29 |
| 1.5 tile | 0.255 | 2.64 | 3.29 |
| 2 tile | 0.138 | 1.43 | 1.78 |

Rules jo in numbers se nikalte hain: (a) normal patterns mein block ki max unchai **1.5 tile**; 2 tile sirf pad ya orb ke saath. (b) 3 tile ya usse unchi cheez cube ke liye sirf pad/orb se. (c) Do spikes ke beech gap kabhi `D_flat` se zyada na ho jab tak orb/pad na ho. (d) Naye gap ko speed `m` se scale karo: `gap_tiles = gap_at_1x × m`, lekin `D_flat − 1.0` se kam rakho.

**Pads aur orbs ki asal reach (Normal speed):**

| Cheez | Velocity | Apex (tiles) | Hawai waqt (s) | Doori (tiles) |
| --- | --- | --- | --- | --- |
| Jump | 865 | 2.21 | 0.449 | 4.67 |
| Orb | 855 | 2.16 | 0.444 | 4.61 |
| Super orb | 1190 | 4.18 | 0.618 | 6.42 |
| Low pad | 975 | 2.81 | 0.506 | 5.26 |
| Pad | 1240 | 4.54 | 0.644 | 6.69 |
| Flip orb | 620 | 1.13 | 0.322 | 3.35 |

**Ship:** upar rukne par `vy` 590 px/s tak 0.18 s mein pahunchta hai (1.2 tile tay karke); neeche girte hue 0.39 s mein (2.6 tile). 1 tile upar jaane mein ≈ 0.165 s (1.7 cols), 1 tile neeche aane mein ≈ 0.24 s (2.5 cols) normal speed par. Rule: har vertical change Δh tile ke liye kam az kam `2.5×Δh + 3` columns horizontal jagah do (speed `m` se multiply).

### 4.3 Speed system

- `speedMultiplier` ko 5-value enum banao: `SLOW 0.807`, `NORMAL 1.0`, `FAST 1.243`, `VERY_FAST 1.502`, `EXTREME 1.849`. `portal_fast/hyper/turbo` ko rename karke `portal_speed_fast`, `portal_speed_very_fast`, `portal_speed_extreme` banao aur `portal_speed_slow` naya jodo; `portal_normal` rahega.
- Har stage ki `baseSpeed = 456.98`. Stage ki alag "feel" sirf speed portals, BPM aur pattern design se aaye.
- Speed change instant ho (GD jaisa), lekin camera lerp aur portal par ek 120 ms ka visual "stretch" lagao.
- Endless mein speed ramp: `m = min(1.502, 1 + 0.004 × elapsed)` (pehle 1.36 tak tha).

### 4.4 Naye vehicles ki physics (shuruaati values, bot se tune honge)

| Vehicle | Control | Physics | Hitbox / rule |
| --- | --- | --- | --- |
| Ball | Tap = gravity flip, sirf surface par (orb/pad ke saath mid-air bhi) | accel 2900 px/s², max 1100 px/s, hold se dobara flip nahi, buffer 0.1 s | cube jaisa 40 px, rotation 540°/s |
| UFO | Har tap par hop, hawa mein bhi | gravity 2400, tap par `vy = −560` (apex ≈ 1.5 tile), max fall 700 | 36 px, chhota dome tilt |
| Wave | Hold = upar, chhodo = neeche | vy = ±vx (45° ka raasta); mini wave mein 2× | hitbox 18 px; floor/ceiling par slide, block/spike par crash |
| Robot (Phase 7) | Hold = variable jump, sirf ground se | hold 0.35 s tak thrust, apex 1.2–3.2 tile | cube jaisa, run animation |

Har vehicle ka apna `stepVehicle()` function ho (strategy pattern) aur engine mein `if (vehicleMode === ...)` ki lambi chain khatam ho. Portal par transition: `vy` ko 35% kar do, rotation snap ya smooth blend (120 ms).

### 4.5 Collision aur hitbox

- Solid blocks: maujooda AABB aur 18 px landing tolerance rakho. Spike ka hitbox 12 px side-inset aur 14 px top-inset rakho; sawblade ka circle radius `0.36 × size` rakho. Wave ka chhota 18 px hitbox alag ho.
- Collision loop abhi har substep par saare objects dekhta hai. Objects ko `col` se sort karo aur sirf player ke aas-paas ki window (`± 4 tiles`) check karo; 1000+ objects wali stages par bhi 240 Hz sustain ho.
- `H` key se debug overlay: hitboxes, orb radius, grid, `col` numbers, FPS. Production build mein sirf `?debug=1` se chale.

### 4.6 Practice mode aur checkpoints

- Snapshot = `{playerX, playerY, playerVy, rotation, gravityDirection, vehicleMode, speedMultiplier, miniFlag, elapsedSeconds, cameraY, triggeredIds[], coinsTaken[]}`.
- Auto-checkpoint har 4 bars par (≈ 78 columns at 128 BPM) aur har portal ke baad; `Z` manual rakho, `X` hata do.
- Practice mein best %, stars, coins aur leaderboard nahi milte; sirf progress dikhta hai ("PRACTICE" badge).
- Crash ke baad respawn 0.35 s mein, last checkpoint par. Music us waqt ke hisaab se seek ho (section 9).

### 4.7 Determinism

Har stage ek fixed data hai (koi `Math.random()` gameplay mein nahi). `Math.random()` sirf particles aur shake mein rahe. Daily Challenge `getUtcDateKey()` se seed leta hai; Endless ki seed run ke saath save ho taake bot replay kar sake.

## 5. Level structure: 10 stages, sliders aur pattern system

Game 10 main stages mein banta hai, jinki kul perfect-run lambai 19 minute 10 second hai (abhi 4:21); har stage ka apna naam, BPM, background theme aur ek naya mechanic hai, aur dialog ke slider mein har stage ek alag slide hai.

### 5.1 Stage roadmap

Columns ka andaza `waqt × 10.386 × average speed` se hai; generator exact `lengthCols` khud nikaale. Waqt woh hai jo stage mein asal mein lagta hai (speed portals ke baad).

| # | Naam | World | Difficulty | BPM | Waqt | ≈ Columns | Vehicles | Naya mechanic |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | DAWN | Skyline | Easy | 118 | 1:40 | 1040 | Cube, Ship (halka) | Jumps, blocks, pad, pehla orb |
| 02 | HORIZON | Skyline | Normal | 124 | 1:45 | 1145 | Cube, Ship | Low pad, orb chain, sawblade, Fast speed |
| 03 | PRISM | Skyline | Normal | 128 | 1:50 | 1110 | Cube, Ball | Ball mode, pink orb/pad, Slow speed |
| 04 | INVERSION | Nightfall | Hard | 132 | 1:50 | 1140 | Cube, Ship, Ball | Gravity portal, flip orb, ceiling runs |
| 05 | NEON GRID | Nightfall | Hard | 136 | 1:55 | 1255 | Cube, UFO, Ship | UFO, moving saws, fading blocks |
| 06 | VELOCITY | Nightfall | Harder | 140 | 1:55 | 1490 | Cube, Ship, UFO | Very fast speed, speed-change chains |
| 07 | DEEP CURRENT | Apex | Harder | 140 | 2:00 | 1245 | Cube, Wave, Ship | Wave, mini wave, size portal |
| 08 | FORGE | Apex | Insane | 146 | 2:00 | 1370 | Cube, Ball, UFO, Wave, Robot | Moving pistons, red pad, fake spikes, Robot |
| 09 | APEX | Apex | Insane | 150 | 2:05 | 1750 | Sab | Extreme speed (1.849×) bursts |
| 10 | AURA CORE | Apex | Extreme | 152 | 2:10 | 1620 | Sab | Finale: sab mechanics ka remix, boss-style climax |
| ∞ | ENDLESS ODYSSEY | Arcade | Endless | 138 | jab tak | — | Sab (unlock hone par) | Procedural, seeded, speed ramp |
| ★ | DAILY | Arcade | Mixed | 132 | \~1:30 | — | Sab | Roz ek seeded run, alag leaderboard |

**Difficulty ka curve:** hazards per 100 columns — Easy 20–26, Normal 26–32, Hard 32–38, Harder 38–44, Insane 42–50, Extreme 50–58. Is hisaab se Dawn ≈ 250 objects aur Apex ≈ 750 objects banega; collision windowing (section 4.5) ke saath yeh theek chalega.

**Unlock rule:** Dawn, Horizon, Prism hamesha khuli; baaqi stage pichhli stage ko 100% karne par khulti hai. Endless 5 stages clear hone par, Daily hamesha khuli. Testing ke liye `?unlockAll=1`.

### 5.2 Slider dialog (stage select)

Maujooda `ready` card (2-column buttons ki grid) ko `LevelSelectDialog` se badlo, jo `@workspace/ui` ke `dialog` + `carousel` (embla) par bane.

- **Slides:** 12 slides (10 stages + Endless + Daily). Desktop par beech wali slide badi aur dono taraf ki jhalak (basis ≈ 68%), mobile par ek slide poori width. Snap-center, swipe, mouse drag, aur `←` `→` keys.
- **World tabs** upar: SKYLINE / NIGHTFALL / APEX / ARCADE. Tab dabane par us world ki pehli slide par scroll ho. Neeche dots ki jagah stage ke naam wali chhoti strip (01 DAWN · 02 HORIZON …) jo active slide ko highlight kare.
- **Har slide mein:** stage ka live mini-preview (us stage ka apna background theme aur ek loop mein chalta chhota player, 20 fps, sirf visible slide par; fallback = ek baked image), code + naam, ek line ka subtitle, difficulty badge, BPM, lambai (m:ss), vehicles ke icons, "NEW" chip (naya mechanic), best % ring, practice best, coins (0/3), stars, aur lock state (lock par chhota tala aur "Clear PRISM to unlock").
- **Buttons:** `PLAY` (primary, Enter/Space), `PRACTICE` (secondary, `P`). Number keys `1`–`9`, `0` se seedha stage.
- **Accessibility:** carousel `role="region"` + `aria-roledescription="carousel"`, har slide `aria-label="Stage 3 of 12: PRISM"`, focus ring, `prefers-reduced-motion` mein auto-animation band.
- Dialog stage select hone par background mein us stage ka theme bhi halke se badal jaye (cross-fade 300 ms), taake slider ghumane par poori screen ki vibe badle.

### 5.3 Level data format: pattern + phrase + stage script

Abhi stage ek lambi function hai jo `LevelBuilder` calls se bani hai. Isay teen layers mein todo:

1. **Pattern** — ek chhota reusable tukda, **8–24 columns** chauda ("chhota footprint"). Fields: `id`, `tags` (jump, orb, pad, gravity, ship, ball, ufo, wave, saw, speed), `mode` (kis vehicle mein chalta hai), `difficulty` 1–10, `minSpeed/maxSpeed`, `widthCols` (declared), `build(b, startCol, ctx) => endCol`. Hazards beat-grid par (5.4).
2. **Phrase** — 4 bars ka silsila (≈ 78 columns at 128 BPM) jo 3–6 patterns jodta hai, ek rhythm ke saath (jaise "3 jumps + rest + orb").
3. **Stage script** — `StageScript = { id, name, bpm, theme, sections: Section[] }`. Section = `{ kind: "intro" | "build" | "drop" | "break" | "climax", durationSec, speed, vehicle, difficultyRange, pool: PatternId[], themeCue }`. Script se `build()` poora object list, `lengthCols`, coins aur checkpoints nikalta hai.

**Pattern library ka target:** 70+ patterns. Cube 24, Ship 10, Ball 8, UFO 8, Wave 8, gravity/orb/pad combos 10, Robot 6. Har pattern ke saath ek bot-verified "timing window" (ms) metadata save ho.

**Lint rules** (build time par fail karein): (a) koi pattern 24 cols se chauda nahi; (b) hard pattern (difficulty ≥ 7) ke baad kam az kam 6 columns ka saans lene ka gap; (c) ek hi pattern lagataar 2 baar se zyada nahi; (d) har naye mechanic ka **teach → practice → combine** order: pehle bina khatre ke dikhao, phir halka test, phir purane mechanic ke saath mila do; (e) har section ke start par 1 beat ka khaali hissa; (f) saare objects `col >= 12` se shuru (player ko tayyar hone ka waqt).

### 5.4 Beat-grid math

BPM se column nikalo, hazard ko beat ya half-beat par rakho. `tiles_per_beat = 10.386 × m × 60 / BPM`. Misal: 128 BPM par 1 beat = 4.87 cols, 1 bar = 19.5 cols. Hazard ki `col` ko `round(k × tiles_per_beat / 2)` par snap karo (half-beat grid); gap ko jump distance (4.67 tiles at 1x, section 4.2) se nikal kar usi grid par round karo, aur speed badalne par timeToCol() use karo (section 9.1). Isse level "music par" mehsoos hota hai.

### 5.5 Folder structure

```text
play/games/dash/
  engine/    dash-engine.ts  collision.ts  checkpoints.ts  vehicles/{cube,ship,ball,ufo,wave,robot}.ts
  levels/    types.ts  builder.ts  beat-grid.ts  patterns/*.ts  stages/01-dawn.ts … 10-aura-core.ts  endless.ts  daily.ts
  render/    renderer.ts  themes/*.ts  layers/*.ts  objects/*.ts  fx/*.ts  sprite-cache.ts
  ui/        level-select-dialog.tsx  hud.tsx  pause-menu.tsx  victory-card.tsx  settings-panel.tsx
  save/      save-data.ts
  tools/     verify-levels.ts  stats.ts
```

Purani files (`dash-engine.ts`, `dash-levels.ts`, `dash-renderer.ts`, `dash-game.tsx`) ko ek sath tod kar mat badlo; phase-wise migrate karo aur beech mein game chalta rahe (section 11).

## 6. Elements catalog: purane aur naye objects

Object types 16 se badhakar lagbhag 45 honge (variants ke saath), aur har object ka size, hitbox, physics value aur pehli stage neeche tay hai. Naye types `DashObjectType` mein jodo aur `LevelBuilder` mein ek method har type ke liye banao.

### 6.1 Hazards aur solids

| Element | Variants | Params aur hitbox | Pehli stage |
| --- | --- | --- | --- |
| Spike | 1x, 2x, 3x ki patti; flipped (ceiling); mini spike (aadhi unchai) | hitbox 12 px side-inset, 14 px top-inset (maujooda); mini = 50% unchai | 01 |
| Fake spike (decor) | Dikhne mein spike, hit nahi karta; sirf outline + 40% alpha | koi collision nahi | 05 |
| Block | 1x1 se 8x3; half-slab (0.5 unchai); pillar (1 wide, lamba) | solid AABB, 18 px landing tolerance | 01 |
| Sawblade | size 0.8 / 1.3 / 2.0; static, up-down sine, circular orbit, rail A→B | circle radius 0.36 × size; rotation beat se sync | 02 |
| Moving saw | amplitude 2–4 tiles, period 2/4 beats, phase offset | position `y = y0 + A·sin(2π·t/period)` (t = level time, deterministic) | 05 |
| Fading block | Player ke 6 tiles andar aate hi gayab, beat par wapas | solid sirf visible hone par | 05 |
| Piston | Column jo har 2 beats mein 0.5 se 3 tile tak nikalta/sikudta hai | solid; crush check = crash | 08 |
| Slope (45°) | Up-right, down-right, flipped | triangle collision; cube par slide + launch, wave ke corridor ke liye zaroori | 07 |
| Wave corridor wall | Slope + block se bani diagonal deewar | gap kam az kam 3 tiles | 07 |

### 6.2 Pads aur orbs (launchers)

| Element | Effect | Velocity (px/s) | Apex (tiles) | Pehli stage |
| --- | --- | --- | --- | --- |
| Yellow pad | Auto-launch | 1240 | 4.54 | 01 |
| Pink pad (maujooda `pad_low`) | Chhota auto-launch | 975 | 2.81 | 02 |
| Red pad | Bohat unchi launch | 1500 | 6.64 | 08 |
| Blue pad | Gravity flip + halka launch | 620 | 1.13 | 04 |
| Yellow orb | Tap par jump | 855 | 2.16 | 01 |
| Pink orb | Tap par chhota jump | 640 | 1.20 | 03 |
| Red orb | Tap par bada jump (maujooda `orb_super`) | 1190 | 4.18 | 02 |
| Blue orb | Tap par gravity flip (maujooda `orb_flip`) | 620 | 1.13 | 04 |
| Green orb | Gravity flip + yellow jaisa jump | 855 | 2.16 | 06 |
| Black orb | Tap par seedha neeche slam | 1150 (neeche) | — | 08 |
| Dash orb | Tap par 0.3 s ke liye seedha dash, gravity band | speed × 1.6 | — | 10 |

Orb rules: activation radius `ORB_TRIGGER_RADIUS` (59.4 px), orb ek hi baar trigger ho, aur tap buffer 0.14 s. Orb ke andar halka pulsing ring aur beat par scale +8% ho. Pad par `squash` animation aur chhota shockwave maujooda tarah.

### 6.3 Portals

| Portal | Variants | Effect | Pehli stage |
| --- | --- | --- | --- |
| Vehicle | Cube, Ship, Ball, UFO, Wave, Robot | Mode badalta hai, transition effect 120 ms | Ship 01, Ball 03, UFO 05, Wave 07, Robot 08 |
| Gravity | Flip (neela-lal), Normal; Green = toggle | `gravityDirection` badalta hai | 04 |
| Speed | Slow 0.807, Normal 1.0, Fast 1.243, Very fast 1.502, Extreme 1.849 | `speedMultiplier` set karta hai, banner + stretch FX | Fast 02, Slow 03, Very fast 06, Extreme 09 |
| Size | Mini, Normal | Player 0.6×; mini mein gaps ko \~0.6× hitbox ka faida | 07 |
| Dual (stretch goal) | Dual on/off | Do player ek saath (ulta gravity) | 10 |

Portal ke andar jaane par gamemode ke hisaab se player ka pehle wala `vy` 35% par aaye (maujooda `playerVy *= 0.35`), aur jis surface par portal hai us par stuck na ho (portal ki height poora floor se ceiling).

### 6.4 Coins, cues aur decor

- **Secret coins (3 per stage):** gold ring, collision radius 18 px. Coin sirf *optional risky raaste* par ho, mandatory raaste par kabhi nahi. Coin tab "pakka" ginta hai jab stage Normal mode mein complete ho; beech mein crash par reset ho jata hai. Coin 1 ≈ 25% par, coin 2 ≈ 55% par, coin 3 ≈ 85% par.
- **Cues (invisible triggers)**, jo stage script mein `col` par rakhe jate hain, objects mein nahi: `theme` (background variant badlo), `pulse` (flash/beat boost), `shake` (screen shake), `zoom` (camera zoom 1.0 → 0.88, ship/wave sections mein), `banner` (text), `music` (section change). Cue ko cross-fade 400–800 ms mein lagao.
- **Decor (collision nahi):** har theme ke parallax-attached objects (section 8). Ek screen par decor 40 se zyada nahi, aur kabhi hazard ko dhundla/chhupata nahi.

### 6.5 Visual clarity ka rule

Hazard hamesha background se zyada contrast mein ho: spike aur saw ka rang theme ke accent se alag, outline 2 px, aur dark theme mein halka glow. Light theme mein outline dark ink ho. Player ke 3 tile aage wale hazards ka contrast sab se zyada ho (distance fade sirf bahut door ke liye).

## 7. Har stage ka detailed design

Har stage ka ek alag "variant" hai: apna theme, BPM, naya mechanic aur ek alag shape; neeche 01 se 10 tak ek ek karke diye gaye hain. Timeline waqt Normal-speed play ke hisaab se hai; "peak" 1–10 ki difficulty scale par stage ki sab se mushkil jagah hai. Har stage mein 3 secret coins rakho (section 6.4).

### 01 DAWN — Easy, 118 BPM, 1:40, peak 3/10

- **Theme:** Coastal dawn. Samundar ka ufuq, sooraj progress ke saath dheere dheere uthta hai, door pahaad, kabhi kabhi parinde. Aasmaan raat ke neele se garm gulabi-sunehri mein badalta hai.
- **Flow:** 0:00–0:12 intro (sirf akeli spikes, pehla 2x spike) → 0:12–0:35 spike groups beat par + 1 tile ke blocks → 0:35–0:55 pehla yellow pad skybridge (neeche safe raasta bhi) → 0:55–1:10 yellow orb pit (pehle 1 orb, phir 2) → 1:10–1:30 halka Ship corridor (8 tile khula, 4 gates, saw nahi) → 1:30–1:40 staircase climax aur finish gate.
- **Sikhana:** jump timing, pad, orb, ship ka basic control. Sab kuch bina khatre ke pehle dikhao.
- **Coins:** skybridge ke oopar (25%), orb pit ke upar extra orb se (55%), ship corridor ke kinare (85%).
- **Timing window:** har obstacle par kam az kam 140 ms.

### 02 HORIZON — Normal, 124 BPM, 1:45, peak 4/10

- **Theme:** Architectural ridge. Dhundli sheher ki skyline: kaanch ke towers, bridges, badal ke beech dhoop ki kirnein. Parallax mein 3 tarah ke towers (door, beech, nazdeek).
- **Flow:** 0:00–0:15 recap + stair + halka slalom → 0:15–0:35 pink (low) pad + pad-split skybridge → 0:35–0:55 red orb vault + 2-orb chain → 0:55–1:15 Ship double-pinch gates + pehla static sawblade → 1:15–1:30 **Fast 1.243×** portal; slalom aur gaps naye speed ke hisaab se → 1:30–1:45 pad + orb canyon + spike finale.
- **Sikhana:** pink pad, red orb, sawblade, pehla speed change.
- **Peak:** Fast section ka double-spike ke baad ka orb.

### 03 PRISM — Normal, 128 BPM, 1:50, peak 5/10

- **Theme:** Crystal cave. Faceted gems, roshni ko todne wale prism shards, deewaron par rainbow-edge wali kirnein. Hue har section mein badalta hai: cyan → violet → magenta.
- **Flow:** 0:00–0:15 cube + pink orbs → 0:15–0:40 **Ball intro** (khula flat raasta, do flips, tap sirf surface par) → 0:40–1:00 Ball + floor/ceiling spikes ki alternating rhythm (har half-bar) → 1:00–1:15 **Slow 0.807×** par precise pink-orb/pad puzzle → 1:15–1:35 cube/ball mix → 1:35–1:50 climax Normal speed par.
- **Sikhana:** Ball mode, pink orb, slow speed.
- **Peak:** Ball ki tez floor-ceiling alternation (har 2.4 cols ek flip).

### 04 INVERSION — Hard, 132 BPM, 1:50, peak 6/10

- **Theme:** Midnight observatory. Taare, telescope domes, constellation ki lines. Gravity ulta hone par taaron ka drift ulta ho jata hai aur camera 3° tilt hota hai.
- **Flow:** 0:00–0:15 cube + blue pad → 0:15–0:40 gravity portal runs (ceiling spikes, platform ke neeche utarna) → 0:40–1:00 blue flip orb chain (upar/neeche/upar) pits ke upar → 1:00–1:20 Ship mein gravity portal (ulta ship) → 1:20–1:35 Ball + gravity portals → 1:35–1:50 climax: har 1–2 bars mein flip.
- **Sikhana:** gravity portal, blue pad/orb, inverted ship.
- **Safety:** gravity portal ke baad pehla hazard kam az kam 8 tiles door.

### 05 NEON GRID — Hard, 136 BPM, 1:55, peak 7/10

- **Theme:** Synthwave. Perspective grid floor (maujooda), stripe wala neon sooraj, wireframe sheher, scanline overlay, beat par halka chromatic aberration. Accent magenta + cyan.
- **Flow:** 0:00–0:15 cube + fake spikes (decor spikes, nuksan nahi) → 0:15–0:40 **UFO intro** (chhote khambhon ke beech tap-hop rhythm) → 0:40–1:05 UFO + up-down moving saws → 1:05–1:25 fading blocks par cube run → 1:25–1:40 Ship neon gates → 1:40–1:55 climax: UFO aur cube har bar badalte hain.
- **Sikhana:** UFO, moving saw, fading block, fake spike.
- **Peak:** UFO + moving saw ka 3-hop sequence.

### 06 VELOCITY — Harder, 140 BPM, 1:55, peak 7.5/10

- **Theme:** Hyper meridian. Speed lines ka lamba tunnel, teal glass, motion-blur streaks; background scroll aur particles speed `m` ke saath tez hote hain.
- **Flow:** 0:00–0:12 Normal → 0:12–0:35 **Fast 1.243×** pad/orb chain → 0:35–0:55 **Very fast 1.502×** orb canyons (gap `D_flat − 1`) → 0:55–1:10 Normal par Ship breather → 1:10–1:35 har 2 bars mein Fast/Slow/Very fast badalta chain (portal se pehle aur baad 1 bar ka safe zone) → 1:35–1:55 climax Very fast UFO + cube.
- **Sikhana:** speed-change chains, Very fast. Har portal ke baad pehla hazard ≥ 10 tiles door.
- **Green orb** yahin pehli baar (section 6.2).

### 07 DEEP CURRENT — Harder, 140 BPM, 2:00, peak 8/10

- **Theme:** Samundar ki gehrai. Bioluminescent jellyfish, upar se aati roshni ki shafts, upar uthte bubbles, kelp, floor par caustic lehrein. Rang gehre neele-hare se aur andhere hote jate hain (depth ke saath).
- **Flow:** 0:00–0:15 cube + **size portal** (mini cube) → 0:15–0:40 **Wave intro** (6 tile chauda corridor, halki slope deewarein) → 0:40–1:05 corridor 5 se 3.5 tile tak sakta hua, zigzag → 1:05–1:25 **mini wave** ka chhota burst + static saw "jellyfish" → 1:25–1:45 Ship reef gates → 1:45–2:00 climax: wave aur cube ki alternating bars.
- **Sikhana:** Wave, mini size, slope collision. Wave corridor kam az kam 3 tiles ka ho aur zigzag ka angle sirf 45° ho (wave ki apni slope).
- **Peak:** mini wave ke 3.5 tile narrow zigzag.

### 08 FORGE — Insane, 146 BPM, 2:00, peak 8.5/10

- **Theme:** Industrial volcano foundry. Lava ki chamak floor par, beat par ghoomte gears, pistons, upar uthte angaare, garmi ki shimmer. Palette gehra laal-narangi.
- **Flow:** 0:00–0:15 cube + dheeme pistons (period 4 beats) → 0:15–0:40 piston run + **red pad** launches → 0:40–1:00 **Robot intro** (Phase 7 se pehle yahan cube ka fallback pattern rakho) → 1:00–1:20 Ball + **black orb** slam → 1:20–1:40 UFO + saws + fake spikes → 1:40–2:00 climax: piston + saw + robot combos.
- **Sikhana:** pistons, red pad, black orb, Robot.
- **Safety:** piston ka timing beat par ho (period 2 ya 4 beats), kabhi random nahi, aur uska state pehle se dikhai de.

### 09 APEX — Insane, 150 BPM, 2:05, peak 9/10

- **Theme:** Obsidian chotti. Kaale shishe ke spires, gulabi-violet aurora ki ribbons, bijli ki chamak, girte sitare. Accent rose (maujooda `apex` palette).
- **Flow:** 0:00–0:10 Normal → 0:10–0:35 Fast se Very fast ki chadhai → 0:35–0:50 **Extreme 1.849× burst #1** (kam hazards, bade gaps; `D_flat` = 8.63 tiles) → 0:50–1:10 gravity + ball Very fast par → 1:10–1:30 Wave Very fast par → 1:30–1:45 **Extreme burst #2** mein Ship → 1:45–2:05 climax: sab modes ka mix.
- **Sikhana:** Extreme speed. Burst ke pehle 1 bar ka saaf warning (screen stretch + beat drop).
- **Peak:** Extreme burst #2 ka ship gate (kam az kam 3 tile gap).

### 10 AURA CORE — Extreme, 152 BPM, 2:10, peak 10/10

- **Theme:** Cosmic core. Nebula, ghoomti hui geometry, "aura" ring jo core ki taraf sikudti hai. Palette pichhli 9 stages ke accents se guzarta hai (har section ek purani world ka "remix").
- **Flow:** 0:00–0:20 Dawn-style cube remix → 0:20–0:40 Horizon pads/orbs → 0:40–1:00 Prism ball → 1:00–1:15 Inversion gravity → 1:15–1:30 Neon UFO → 1:30–1:45 Deep Current wave → 1:45–2:00 Forge pistons + robot → 2:00–2:10 finale: **dash orb** + Extreme speed, aur core gate par bada shockwave.
- **Dual portal (stretch):** agar Phase 7 mein time ho to 1:15–1:30 mein dual-cube section.
- **Reward:** is stage ke 3 coins mil jayen to Aura skin unlock (section 9).

### Endless Odyssey aur Daily

- **Endless:** maujooda bag-deck ko naye pattern library se chalao. Har 140 columns par sector aur background theme badle (10 stages ke themes cycle). Speed ramp section 4.3. Sirf unlocked mechanics ka pool use ho, taake naya khiladi ulajh na jaye. Score `distance + coins×50 + beats×1`.
- **Daily:** `getUtcDateKey()` se seed; 6 patterns × 3 sections (≈ 1:30), sab ko ek jaisa. Alag leaderboard (section 9).

## 8. Graphics aur background theme

Abhi saari stages ek hi renderer se bani hain aur sirf rang badalte hain; naya renderer har stage ko ek `StageTheme` deta hai jis mein apne layers, shapes, particles, floor aur effects hon, taake har stage pehli nazar mein alag lage.

### 8.1 Layer stack (peeche se aage)

1. **Sky gradient** — 3 keyframes (0%, 50%, 100% progress) ke beech morph hota hai.
2. **Celestial** — sooraj/chand/taare/aurora/nebula (theme ke hisaab se).
3. **Far parallax (0.06–0.10×)** — pahaad, skyline, crystals.
4. **Mid parallax (0.18–0.28×)** — towers, domes, jellyfish, gears.
5. **Near decor (0.4–0.6×)** — silhouette pillars, kelp, pipes; kam alpha, hazard se kabhi mat milein.
6. **Ambient particles** — dhool, bubbles, embers, speed streaks.
7. **Floor aur ceiling** — theme-specific surface.
8. **Objects** — blocks, spikes, saws, pads, orbs, portals, coins.
9. **Player, trail, particles, shockwaves.**
10. **Foreground FX** — vignette, scanlines, chromatic aberration, heat shimmer, light shafts.
11. **HUD** (DOM, canvas ke upar).

`DashStageBiome` ko badha kar `StageTheme` banao: maujooda `skyTopDark/MidDark/TopLight/MidLight/mountainDark/Light/accent` rakho, aur `secondary`, `hazardColor`, `blockSkin`, `layers[]`, `particles`, `floorStyle`, `fx[]`, `progressKeyframes[]` jodo.

### 8.2 Har stage ka theme

| Stage | Accent | Far layer | Mid layer | Particles | Floor | Khaas FX |
| --- | --- | --- | --- | --- | --- | --- |
| 01 DAWN | #17ACBA, sunrise #FFB27A | Faceted pahaad + samundar line | Lighthouse aur pier silhouettes | Parinde, dhool | Bevelled glass-sand | Sooraj ki kirnein, sooraj progress se uthta hai |
| 02 HORIZON | #0EA5E9 | Skyline silhouettes | Kaanch ke towers (jalti khidkiyan) | Badal ki lakeerein | Concrete plaza panels | God rays |
| 03 PRISM | #A78BFA (hue cycle) | Crystal spires | Tairte prisms (rainbow bars) | Chamakte glints | Faceted crystal | Chromatic split beams |
| 04 INVERSION | #38BDF8 | Taaron ka aasman + constellation lines | Observatory domes | Toot-te taare | Reflective kaala glass | Gravity flip par drift ulta, 3° tilt |
| 05 NEON GRID | #F472B6 + #22D3EE | Stripe wala neon sooraj + wireframe skyline | Wire pyramids | Grid sparks | Perspective grid (maujooda) | Scanlines, beat par chromatic aberration |
| 06 VELOCITY | #14B8A6 | Converging tunnel rings | Speed pylons | Speed streaks (lambai ∝ `m`) | Chamakti strip lights | Motion blur, FOV stretch |
| 07 DEEP CURRENT | #22D3EE on #07263B | Roshni ki shafts + abyss silhouettes | Jellyfish (bioluminescent) | Upar uthte bubbles | Ret + caustics | Depth fog, halka wavy distortion |
| 08 FORGE | #F97316 | Volcano + dhuan | Gears aur pipes (beat par ghoomte) | Embers | Lava crust glow | Heat shimmer, flicker |
| 09 APEX | #F43F5E | Obsidian spires | Aurora ribbons | Girte sitare | Kaala glass | Beat drop par bijli ki chamak |
| 10 AURA CORE | Sab accents ka cycle | Nebula | Ghoomti geometry rings | Core ki taraf sikudte motes | Energy plane | Bloom, ring pulse |

Har theme ke liye dark aur light dono variants banao. Light theme mein glow ki jagah soft shadow aur dark ink outline.

### 8.3 Object skins

- **Block:** bevel + andar ka theme-specific pattern (grid, crystal facet, rivet, circuit). Platform ke upar 2 px highlight edge, taake landing surface saaf dikhe.
- **Spike:** faceted triangle, andar halka glow, `hazardColor` outline 2 px. **Sawblade:** 8–12 daant, ghoomne ki speed beat se sync, center par accent dot.
- **Pad:** chevron glow jo beat par chamakta hai. **Orb:** double ring + beat par +8% pulse. **Portal:** do-tone ellipse, peeche wala aadha player ke peeche aur aage wala aage draw ho (depth), andar swirl particles.
- **Coin:** ghoomti sunehri ring, shimmer. **Finish gate:** badi arch, particles andar kheenchte hain.
- **Player:** maujooda Aura cube + 5 aur vehicle designs (ship, ball, UFO, wave, robot) ek hi design language mein; trail ribbon gradient mein; wave ke peeche seedhi line wali trail.

### 8.4 Juice (effects)

- Beat par: background brightness +4%, objects ki scale +4%, floor line pulse (maujooda `beatPulse` ko aur jagah lagao).
- Death: 0.25 s freeze + cube 12 shards mein tootta hai + ring shockwave + screen shake (maujooda).
- Portal transition: ring burst + 150 ms colour wash. Speed portal: horizontal stretch + speed lines. Orb: ring burst. Coin: sparkle burst + chhota chime.
- Victory: gate shockwave, confetti shards, camera zoom-out, stars ka animation.
- Cues (section 6.4) se section badalte hi theme cross-fade.

### 8.5 "Chhote footprints" ka visual matlab

Agar aap ko objects visually bade lag rahe hain to physics (`TILE_SIZE = 44`) mat badlo; sirf camera ka `viewScale` (default 1.0, 0.85–1.0 ka option) badlo taake zyada aage ka rasta dikhe. Level ke pattern chhote (8–24 cols) rakhne ka faisla section 5.3 mein hai.

### 8.6 Performance budget

- Target: 60 fps 1080p par, mid-range phone par bhi. Frame render ≤ 8 ms desktop, ≤ 12 ms phone.
- Viewport culling: sirf screen ke ±2 tiles ke objects draw karo (objects `col` se sorted hon).
- Static layers (pahaad, skyline) ko theme ke hisaab se **offscreen canvas strip** (tileable 2048 px) mein ek baar bana kar `drawImage` se scroll karo; har frame gradient mat banao.
- Glow ke liye `shadowBlur` kam se kam; glow sprites pehle se render karke `globalCompositeOperation = "lighter"` se draw karo (`sprite-cache.ts`, DPR ke hisaab se).
- Caps: particles 250 (mobile 120), trail 30, decor on-screen ≤ 40, draw calls ≤ 400 per frame.
- Adaptive quality: 60 frames ka average dekho; > 18 ms to "medium" (bloom/aberration band), > 24 ms to "low" (particles aadhe, parallax 2 layers). Settings mein Graphics: Auto / High / Low.
- Safety: flash cues 3 per second se zyada nahi, aur `prefers-reduced-motion` mein shake, flash aur aberration band.

## 9. Audio, UI aur progression

Rhythm game ki jaan music hai, isliye har stage ka apna original gaana hona chahiye jo level ke sections (intro, build, drop, break, climax) ke saath chale; saath mein UI, save-data aur leaderboard ko production level par lana hai.

### 9.1 Music system

- **Copyright safe:** GD ke gaane ya kisi aur ka gaana mat use karo. Ya to apna sequencer (neeche) ya royalty-free/CC0 loops jinke licence repo mein likhe hon.
- `soundEngine.startDashBeat(bpm)` ko `startDashSong(songId, offsetSec)` se badlo: WebAudio `AudioContext` clock par lookahead scheduler (har 25 ms par 100 ms aage tak notes schedule). Layers: drums (kick/snare/hat), bass, arp, pad, lead. Section ke hisaab se layers on/off (intro mein sirf kick+pad, drop mein sab).
- `seek(offsetSec)` zaroori hai: practice checkpoint par respawn karte waqt music usi jagah se chale (0.3 s fade).
- **Level aur music ka sync:** gaane ka tempo fixed rehta hai, lekin speed portal se `tiles_per_beat` badalta hai. Isliye level builder objects ko **beat-time** par rakhe aur `timeToCol(t)` se column nikaale, jo speed regions ko jodta hai (`col = Σ 10.386 × m_i × Δt_i`). Is tarah speed badalne ke baad bhi hazard beat par aate hain.
- Hidden tab par game aur music pause (`visibilitychange`).

| Stage | BPM | Scale / mood | Lead sound |
| --- | --- | --- | --- |
| 01 DAWN | 118 | D major pentatonic, khula aur halka | Soft pluck |
| 02 HORIZON | 124 | G Mixolydian, uthta hua | Bright saw |
| 03 PRISM | 128 | C Lydian, chamakdar | Glass bell |
| 04 INVERSION | 132 | A minor, rahasyamay | Hollow pad lead |
| 05 NEON GRID | 136 | F minor synthwave arps | Analog square |
| 06 VELOCITY | 140 | E minor, tez 16th arps | Fast pluck arp |
| 07 DEEP CURRENT | 140 | C Dorian, gehra aur dheema lead | Warm sine |
| 08 FORGE | 146 | D Phrygian, bhaari | Distorted saw |
| 09 APEX | 150 | A harmonic minor, dramatic | Supersaw |
| 10 AURA CORE | 152 | Sab keys ke beech modulate | Sab ka remix |

**SFX jo jodne hain:** portal (har type ki alag), coin, checkpoint, ball flip, UFO hop, wave whoosh (`vy` ke saath pitch), robot step, piston thump, saw whirr (distance se volume), star unlock fanfare, slider badalne ki tick. Mixer: master/music/SFX alag sliders, mute save ho; audio pehle input par unlock (maujooda `soundEngine.unlock()`).

### 9.2 HUD aur screens

- **HUD:** maujooda progress bar + attempt + %, ab saath mein mode icon, speed indicator, coin pips, "PRACTICE" badge, aur progress bar par best-% ka nishan.
- **Pause menu:** Resume, Restart, Practice on/off, Settings, Stage select. `P`/`Esc` se.
- **Victory card:** 1–3 stars, coins, waqt, attempts, "NEW BEST", Next stage, Replay, score submit.
- **Settings:** music/SFX volume, Graphics (Auto/High/Low), reduced motion, view scale, hitbox debug (sirf debug mode).
- **Mobile:** poori screen tap = jump, safe-area insets, portrait mein "landscape mein ghumao" ka halka hint, `touch-action: none`, context-menu band.

### 9.3 Progression aur save-data v2

`localStorage` key `aura_dash_save_v2` (JSON, har read/write try/catch mein). Purani `aura_dash_best_<id>` keys pehli baar padh kar migrate ho jayein.

```ts
interface DashSaveV2 {
  version: 2;
  stages: Record<StageId, {
    bestPct: number; practiceBestPct: number; completed: boolean;
    bestTimeSec?: number; fewestAttempts?: number;
    coins: [boolean, boolean, boolean]; stars: 0 | 1 | 2 | 3;
  }>;
  endlessBest: number;
  dailyBest?: { dateKey: string; score: number };
  totals: { attempts: number; jumps: number; playSec: number };
  settings: { music: number; sfx: number; quality: "auto" | "high" | "low"; reducedMotion: boolean; viewScale: number };
  unlocks: { skins: string[]; trails: string[] };
}
```

**Stars:** 1★ stage clear; 2★ clear + kam az kam 2 coins; 3★ clear + teeno coins. **Unlocks:** 5★ → pehla trail, 15★ → doosra skin, 30★ → "Aura Prime" skin; AURA CORE ke 3 coins → khaas skin.

### 9.4 Leaderboard aur API

- `app/api/play/scores/route.ts` mein `VALID_GAMES` mein `"dash"` jodo aur Dash `game: "relay"` ke bajaye `game: "dash"` bheje. `onOpenLeaderboard` ka type `"relay" | "cadence" | "dash"` ho aur `leaderboard-drawer.tsx` mein Dash tab aaye. Pehle `packages/db/src/schema.ts` ka play-scores table padho aur sirf zaroori columns jodo.
- Modes: `daily`, `endless`, `stage` (metric mein `stageId`, fastest clear time). Score formula (stage): `(coins × 500) + (stars × 1000) + max(0, 3000 − attempts × 20)`; endless = `distance + coins × 50`.
- **Server-side sanity:** `durationSec` aur `score` ka plausibility check (distance/duration, max speed 19.2 tiles/s se zyada nahi), score ki upper bound, naam sanitise (maujooda). Rate-limit abhi memory mein hai (serverless mein reset ho jata hai); mumkin ho to DB ya KV par lao.
- Yeh client-trusted rehta hai; pura anti-cheat is plan ka hissa nahi, sirf bholay-bhaale glitches rokne ke checks.

## 10. Difficulty balancing aur QA

Lambi stages tabhi maze ki hoti hain jab har hissa insaan ke liye jeetna mumkin ho, isliye ek automated bot har stage ko verify kare aur har jagah ki timing-slack naape; hath se "lagta hai theek hai" par bharosa nahi karna.

### 10.1 Bot verifier (`tools/verify-levels.ts`)

- `DashEngine` ko `silent: true` mein headless chalao, `stepFixed()` 240 Hz par. Engine mein `snapshot()` aur `restore()` hon (wahi jo practice checkpoint ke liye hain, section 4.6).
- **Search:** har 1/60 s par teen faislay (press, hold, release). State hash = `(x bucket 4 px, y bucket 4 px, vy bucket 40, gravity, vehicle, speedMultiplier)`; beam search (width 2000) se aage badho. Stage ke finish gate tak pahunch gaye to "beatable".
- **Insani hadein:** input 60 Hz par frame-aligned, kam az kam hold 50 ms, aur 2 second ke window mein clicks per second ki hadd (neeche table). Bot koi aisi tarkeeb na nikaale jo insaan nahi kar sakta.
- **Output:** `stage-XX.solution.json` (press/release ka timeline, regression ke liye), aur har hazard cluster ke liye **timing slack (ms)**: solution ke press ko `±k` frame khiska kar dekho ki kitni window mein bot phir bhi jeet jata hai; chhoti window = mushkil jagah.
- CI mein `pnpm --filter web verify:levels` fail ho agar koi stage unwinnable ho ya slack threshold se kam ho. Script `esbuild`/`tsx` se chalayi ja sakti hai (`dash-levels.ts` ke imports ke saath).

### 10.2 Difficulty ke targets

| Difficulty | Kam az kam slack | Max clicks per second | Hazards per 100 cols | Andaza attempts (normal) |
| --- | --- | --- | --- | --- |
| Easy (01) | 120 ms | 4 | 20–26 | 3–8 |
| Normal (02, 03) | 90 ms | 5 | 26–32 | 8–35 |
| Hard (04, 05) | 70 ms | 6.5 | 32–38 | 25–90 |
| Harder (06, 07) | 55 ms | 7.5 | 38–44 | 60–170 |
| Insane (08, 09) | 45 ms | 8.5 | 42–50 | 120–400 |
| Extreme (10) | 35 ms | 9 | 50–58 | 300+ |

Attempts ke andaze design targets hain, wada nahi; practice mode ke saath yeh kaafi kam ho jate hain. Har stage mein kam az kam 15% columns "saans lene" ke hon (koi hazard nahi), aur har 4 bars mein ek aisa gap ho.

### 10.3 Tuning loop

Bot ki slack threshold se kam aaye to: gap ko 0.5 tile badhao, ya hazard ko 1 column khisakao (beat-grid ke andar), ya difficulty 1 par kam karo; phir bot dobara chalao. Naye mechanic ke pehle pattern par slack Easy se bhi zyada ho (≥ 150 ms).

### 10.4 Death heatmap (sirf local)

Har crash ka `col` save-data mein (max 200 entries per stage) rakho. `?debug=1` par stage ke upar ek histogram dikhao taake developer dekh sake ke log kahan mar rahe hain. Koi personal data na ho; server par bhejna optional aur anonymous.

### 10.5 Test checklist

- **Unit (vitest ya node:test):** engine determinism (same inputs → same end state), jump apex aur air time formulas se ±1 px/±1 ms, speed table, 1.5 tile block par landing chaaron speeds par, orb radius, pad velocities, snapshot/restore barabar, save-data migration, `timeToCol()`.
- **Level tests:** lint rules (5.3), bot verification, coins mandatory raaste par na hon aur reachable hon, `col >= 12`, solids/hazards overlap nahi, lambai 90–130 s (±5%).
- **Visual tests:** Playwright (Chromium) se har theme ke 0%, 50%, 100% par light aur dark screenshots; hazard aur background ka contrast ≥ 3:1.
- **Performance:** Playwright + CPU throttle 4× par APEX (sab se ghani stage) mein frame time p95 ≤ 16.7 ms.
- **Manual:** har stage keyboard aur touch par; pause/resume hawa mein; tab switch; resize/rotate; light/dark beech run mein badalna; audio unlock; leaderboard submit; practice checkpoint se respawn par music sync.
- **Browsers:** Chrome, Safari (iOS), Firefox.

## 11. Implementation phases aur final checklist

Kaam 9 phases mein hota hai (andaza: akele developer + AI agent ke saath 4–6 hafte), aur har phase ke end par game chalta rehna chahiye; agent ek phase poora karke, gate pass karke hi agle par jaye.

### 11.1 Phases aur unke gates

1. **Phase 0 — Safety net (0.5 din).** Branch `feat/aura-dash-v2` banao, `pnpm install`, `pnpm typecheck`, `pnpm lint` chalao, maujooda stats script (`tools/stats.ts`) rakho, test harness lagao, `DashEngine.snapshot()/restore()` ka skeleton likho. **Gate:** purana game bilkul waise hi chalta hai, typecheck clean.
2. **Phase 1 — Engine refactor (2–3 din).** `BASE_SPEED_PX`, 5-value speed enum, `vehicles/` strategy (cube, ship pehle se hain), collision windowing, practice mode + checkpoints, `?debug=1` overlay. **Gate:** unit tests (determinism, formulas, snapshot) pass; purane 5 levels chalein.
3. **Phase 2 — Level system (3–4 din).** `types`, `builder`, `beat-grid`, `timeToCol`, 24 cube patterns + 10 ship patterns, lint, bot verifier. Stages **01 DAWN** aur **02 HORIZON** naye format mein, lambi (≥ 100 s). **Gate:** dono stages bot se verified, slack thresholds pass.
4. **Phase 3 — Slider dialog aur UI (2–3 din).** `LevelSelectDialog` (embla carousel, world tabs, locks), HUD, pause menu, victory card, settings, save-data v2 + migration. **Gate:** 2 stages slider mein chalein, keyboard/swipe/mobile theek.
5. **Phase 4 — Naye modes aur elements (3–4 din).** Ball, UFO, Wave + slopes, size portal, naye pads/orbs, moving saws, fading blocks, pistons, coins. Stages **03–07** ek ek karke (har stage ka delivery checklist neeche). **Gate:** 7 stages bot se verified.
6. **Phase 5 — Visual themes (4–5 din).** `StageTheme`, layers, sprite cache, har stage ka theme, juice, adaptive quality, skins. Isay stages ke saath saath bhi kar sakte hain. **Gate:** 60 fps, light/dark screenshots theek.
7. **Phase 6 — Audio (3 din).** Sequencer, 10 songs, SFX, mixer, `seek()`. **Gate:** har stage ka music beat par chale aur practice respawn par sync rahe.
8. **Phase 7 — Baaqi content (3–4 din).** Robot, dash orb, (dual, stretch), stages **08–10**, Endless/Daily naye pool se. **Gate:** 10 stages bot se verified, har ek 90–130 s.
9. **Phase 8 — Leaderboard, polish aur QA (2–3 din).** API + schema, anti-glitch checks, visual aur perf tests, bug bash, cross-browser. **Gate:** section 10.5 ki poori checklist.

### 11.2 Har stage ki delivery checklist

Har stage tabhi "done" hai jab yeh sab ho:

- [ ] Stage script (`stages/NN-name.ts`) section 7 ke flow ke mutabiq, lambai target ke ±5%.
- [ ] Naye mechanic ka teach → practice → combine order.
- [ ] 3 coins, optional raaste par.
- [ ] Bot verified aur slack threshold pass (section 10.2).
- [ ] Apna `StageTheme` (light + dark) aur contrast check.
- [ ] Apna song (BPM stage se match) aur section cues.
- [ ] Slider slide ka preview, subtitle, difficulty badge.
- [ ] Screenshot tests aur frame-time check.

### 11.3 Khatre aur unka ilaaj

- **Scope:** Robot, dash orb aur Dual stretch goals hain; agar waqt kam ho to Forge mein Robot ki jagah cube fallback aur Aura Core mein dual ke baghair chalao.
- **Mushkil timing:** hamesha bot ke slack se faisla karo, apni raay se nahi; naye mechanic ka pehla pattern bohat asaan rakho.
- **Performance:** pehle sprite cache aur offscreen strips, phir bloom; mobile par adaptive quality hamesha on.
- **Music ka licence:** sirf original ya CC0/licensed tracks; licence repo mein likha ho.
- **Purana code:** ek sath mat toro; har phase mein purana level chalta rahe jab tak naya replace na ho.

### 11.4 Agent ka pehla kaam (yahin se shuru karo)

1. `AGENTS.md` aur `node_modules/next/dist/docs/` ki relevant guide padho.
2. `git checkout -b feat/aura-dash-v2`, phir `pnpm install` aur `pnpm typecheck`.
3. Section 2 ki table se maujooda code ko samjho, phir Phase 0 shuru karo.
4. Har phase ke baad ek chhota summary likho: kya badla, gate pass hua ya nahi, agla kadam.
5. Jahan is document mein koi number ya faisla saaf nahi, bot aur section 4 ke formulas se tay karo, aur faisla yahin note kar do.
