import test from "node:test";
import assert from "node:assert/strict";
import { DASH_STAGES } from "../../dash-levels";
import { contrastRatio, lerpHex } from "../color-utils";
import { STAGE_THEMES, resolveEffectiveStageTheme } from "../themes";

test("Every handcrafted stage has a unique StageTheme with 3 progress keyframes", () => {
  const keys = [
    "dawn",
    "horizon",
    "prism",
    "inversion",
    "neon_grid",
    "velocity",
    "deep_current",
    "forge",
    "apex",
    "aura_core",
  ] as const;
  const signatures = new Set<string>();

  for (const id of keys) {
    const theme = STAGE_THEMES[id];
    assert.ok(theme, `Missing STAGE_THEMES entry for ${id}`);
    assert.equal(theme.progressKeyframes.length, 3);
    const sig = `${theme.blockSkin}|${theme.floorStyle}|${theme.celestialKind}|${theme.particleKind}`;
    signatures.add(sig);

    const st = DASH_STAGES.find((s) => s.id === id);
    assert.ok(st, `Missing DASH_STAGES entry for ${id}`);
  }

  // Verify visual variety across all 10 distinct handcrafted stage aesthetics
  assert.equal(signatures.size, 10);
});

test("StageTheme contrast ratio stays >= 3.0:1 across light and dark polarities (Section 6.5 & 10.5)", () => {
  for (const [id, theme] of Object.entries(STAGE_THEMES)) {
    for (const frac of [0, 0.5, 1]) {
      const resolved = resolveEffectiveStageTheme(
        theme.themeId,
        theme,
        frac,
        null,
        null,
        1
      );

      // Dark mode: hazards outline with high-contrast #F8FAFC / hazardColorDark against dark sky
      const darkOutlineRatio = contrastRatio("#F8FAFC", resolved.skyMidDark);
      const darkHazardRatio = contrastRatio(resolved.hazardColorDark, resolved.skyTopDark);
      assert.ok(
        darkOutlineRatio >= 3.0 && darkHazardRatio >= 3.0,
        `${id}@${frac} dark contrast below 3:1 (outline=${darkOutlineRatio.toFixed(2)}, hazard=${darkHazardRatio.toFixed(2)})`
      );

      // Light mode: hazards fill with #0F1523 ink & outline with hazardColorLight against light sky
      const lightInkRatio = contrastRatio("#0F1523", resolved.skyMidLight);
      const lightHazardRatio = contrastRatio(resolved.hazardColorLight, resolved.skyTopLight);
      assert.ok(
        lightInkRatio >= 3.0 && lightHazardRatio >= 3.0,
        `${id}@${frac} light contrast below 3:1 (ink=${lightInkRatio.toFixed(2)}, hazard=${lightHazardRatio.toFixed(2)})`
      );
    }
  }
});

test("Section themeCue variants and color lerp blend smoothly", () => {
  const mid = lerpHex("#000000", "#FFFFFF", 0.5);
  assert.ok(mid.toLowerCase() === "#808080" || mid.toLowerCase() === "#7f7f7f");

  const prism = STAGE_THEMES.prism!;
  const a = resolveEffectiveStageTheme("prism", prism, 0.5, "prism-cyan", "prism-magenta", 0);
  const b = resolveEffectiveStageTheme("prism", prism, 0.5, "prism-cyan", "prism-magenta", 1);
  assert.equal(a.accent.toLowerCase(), "#22d3ee");
  assert.equal(b.accent.toLowerCase(), "#ec4899");
});
