"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  LockIcon,
  SlidersHorizontalIcon,
  VolumeHighIcon,
  VolumeOffIcon,
} from "@hugeicons/core-free-icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Slider } from "@workspace/ui/components/slider";
import { Switch } from "@workspace/ui/components/switch";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group";
import { Separator } from "@workspace/ui/components/separator";
import { cn } from "@/lib/utils";
import type { StudioTheme } from "../../../engine/canvas-utils";
import { soundEngine } from "../../../engine/sound-engine";
import {
  DASH_SKIN_CATALOG,
  DASH_TRAIL_CATALOG,
  type DashQualitySetting,
  type DashSettingsData,
} from "../save/save-data";

interface DashSettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  theme: StudioTheme;
  settings: DashSettingsData;
  unlocks?: { skins: string[]; trails: string[] };
  onUpdateSettings: (partial: Partial<DashSettingsData>) => void;
  allowDebug: boolean;
  debugOverlay: boolean;
  onToggleDebugOverlay: (next: boolean) => void;
}

interface CosmeticTileProps {
  name: string;
  unlockHint: string;
  owned: boolean;
  selected: boolean;
  onSelect: () => void;
}

function CosmeticTile({
  name,
  unlockHint,
  owned,
  selected,
  onSelect,
}: CosmeticTileProps) {
  return (
    <button
      type="button"
      disabled={!owned}
      onClick={onSelect}
      className={cn(
        "flex flex-col gap-0.5 rounded-lg border px-2.5 py-2 text-left font-mono text-[11px] transition-colors min-w-0",
        selected
          ? "border-primary bg-primary/12 text-primary font-semibold"
          : owned
            ? "border-border bg-muted/40 text-foreground hover:bg-muted/80"
            : "border-border/60 bg-muted/20 text-muted-foreground opacity-65 cursor-not-allowed"
      )}
    >
      <span className="truncate">{name}</span>
      <span className="inline-flex items-center gap-1 text-[9px] opacity-80 truncate">
        {!owned && (
          <HugeiconsIcon icon={LockIcon} className="size-2.5 shrink-0" strokeWidth={2} />
        )}
        <span className="truncate">
          {owned ? (selected ? "Active" : "Unlocked") : unlockHint}
        </span>
      </span>
    </button>
  );
}

export function DashSettingsPanel({
  open,
  onOpenChange,
  theme,
  settings,
  unlocks,
  onUpdateSettings,
  allowDebug,
  debugOverlay,
  onToggleDebugOverlay,
}: DashSettingsPanelProps) {
  const isDark = theme === "obsidian";
  const unlockedSkins = unlocks?.skins ?? ["aura_classic"];
  const unlockedTrails = unlocks?.trails ?? ["trail_cyan"];
  const [muted, setMuted] = React.useState(() => soundEngine.isMuted());

  React.useEffect(() => {
    setMuted(soundEngine.isMuted());
  }, [open]);

  const masterVal = settings.masterVolume ?? 1;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          isDark && "dark",
          "flex flex-col w-full max-w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[88dvh] overflow-y-auto min-w-0 p-5 sm:p-6 gap-4 border-border bg-popover text-popover-foreground shadow-2xl"
        )}
      >
        <DialogHeader className="gap-1 pr-8">
          <div className="flex items-center gap-2 text-primary font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
            <HugeiconsIcon icon={SlidersHorizontalIcon} className="size-3.5" strokeWidth={2} />
            <span>Audio, Visuals &amp; Accessibility</span>
          </div>
          <DialogTitle className="font-heading text-xl font-bold">
            Dash Settings
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Saved automatically to local storage. Adjust audio balance, camera zoom, or motion.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {/* Master Volume + Quick Mute */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-xs gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = !muted;
                    soundEngine.setMuted(next);
                    setMuted(next);
                  }}
                  aria-label={muted ? "Unmute audio" : "Mute audio"}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer",
                    muted
                      ? "border-destructive/40 bg-destructive/10 text-destructive"
                      : "border-border bg-muted/40 text-foreground hover:bg-muted/80"
                  )}
                >
                  <HugeiconsIcon
                    icon={muted ? VolumeOffIcon : VolumeHighIcon}
                    className="size-3"
                    strokeWidth={2}
                  />
                  <span>{muted ? "Muted" : "Mute"}</span>
                </button>
                <span className="font-medium">Master Volume</span>
              </div>
              <span className="text-primary font-bold">
                {muted ? "Muted" : `${Math.round(masterVal * 100)}%`}
              </span>
            </div>
            <Slider
              value={[Math.round(masterVal * 100)]}
              min={0}
              max={100}
              step={5}
              onValueChange={(val) => {
                const num = Array.isArray(val) ? val[0] ?? 100 : val;
                if (muted && num > 0) {
                  soundEngine.setMuted(false);
                  setMuted(false);
                }
                onUpdateSettings({ masterVolume: num / 100 });
              }}
            />
          </div>

          {/* Music Volume */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="font-medium">Music Volume</span>
              <span className="text-primary font-bold">
                {Math.round(settings.music * 100)}%
              </span>
            </div>
            <Slider
              value={[Math.round(settings.music * 100)]}
              min={0}
              max={100}
              step={5}
              onValueChange={(val) => {
                const num = Array.isArray(val) ? val[0] ?? 75 : val;
                onUpdateSettings({ music: num / 100 });
              }}
            />
          </div>

          {/* SFX Volume */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="font-medium">SFX Volume</span>
              <span className="text-primary font-bold">
                {Math.round(settings.sfx * 100)}%
              </span>
            </div>
            <Slider
              value={[Math.round(settings.sfx * 100)]}
              min={0}
              max={100}
              step={5}
              onValueChange={(val) => {
                const num = Array.isArray(val) ? val[0] ?? 85 : val;
                onUpdateSettings({ sfx: num / 100 });
                soundEngine.playSliderTick();
              }}
            />
          </div>

          <Separator />

          {/* Camera View Scale */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-xs">
              <div>
                <div className="font-medium">Camera View Scale</div>
                <div className="text-[10px] text-muted-foreground">
                  Zoom out slightly (85%) to preview upcoming jumps sooner
                </div>
              </div>
              <span className="text-primary font-bold shrink-0">
                {Math.round(settings.viewScale * 100)}%
              </span>
            </div>
            <Slider
              value={[Math.round(settings.viewScale * 100)]}
              min={85}
              max={100}
              step={5}
              onValueChange={(val) => {
                const num = Array.isArray(val) ? val[0] ?? 100 : val;
                onUpdateSettings({ viewScale: num / 100 });
                soundEngine.playSliderTick();
              }}
            />
          </div>

          {/* Graphics Quality */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-xs font-medium">Graphics Quality</div>
              <div className="font-mono text-[10px] text-muted-foreground">
                Controls background particles &amp; glow passes
              </div>
            </div>
            <ToggleGroup
              value={[settings.quality]}
              onValueChange={(vals) => {
                const next = vals[0] as DashQualitySetting | undefined;
                if (next) {
                  soundEngine.playHoverTick(600);
                  onUpdateSettings({ quality: next });
                }
              }}
              size="sm"
              variant="outline"
            >
              <ToggleGroupItem value="auto" className="font-mono text-[11px] capitalize">
                Auto
              </ToggleGroupItem>
              <ToggleGroupItem value="high" className="font-mono text-[11px] capitalize">
                High
              </ToggleGroupItem>
              <ToggleGroupItem value="low" className="font-mono text-[11px] capitalize">
                Low
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          <Separator />

          {/* Avatar Skins & Trail Presets */}
          <div className="flex flex-col gap-2">
            <div className="font-mono text-xs font-medium">Avatar Skin</div>
            <div className="grid grid-cols-2 gap-1.5">
              {DASH_SKIN_CATALOG.map((skin) => (
                <CosmeticTile
                  key={skin.id}
                  name={skin.name}
                  unlockHint={skin.unlockHint}
                  owned={unlockedSkins.includes(skin.id)}
                  selected={settings.selectedSkin === skin.id}
                  onSelect={() => {
                    soundEngine.playHoverTick(640);
                    onUpdateSettings({ selectedSkin: skin.id });
                  }}
                />
              ))}
            </div>

            <div className="font-mono text-xs font-medium pt-1">Trail Ribbon</div>
            <div className="grid grid-cols-3 gap-1.5">
              {DASH_TRAIL_CATALOG.map((trail) => (
                <CosmeticTile
                  key={trail.id}
                  name={trail.name}
                  unlockHint={trail.unlockHint}
                  owned={unlockedTrails.includes(trail.id)}
                  selected={settings.selectedTrail === trail.id}
                  onSelect={() => {
                    soundEngine.playHoverTick(660);
                    onUpdateSettings({ selectedTrail: trail.id });
                  }}
                />
              ))}
            </div>
          </div>

          <Separator />

          {/* Reduced Motion */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-xs font-medium">Reduced Motion</div>
              <div className="font-mono text-[10px] text-muted-foreground">
                Disables camera shake and intense beat flash
              </div>
            </div>
            <Switch
              checked={settings.reducedMotion}
              onCheckedChange={(checked) => {
                soundEngine.playHoverTick(540);
                onUpdateSettings({ reducedMotion: checked });
              }}
              aria-label="Reduced Motion"
              className="data-unchecked:bg-slate-300 dark:data-unchecked:bg-white/20"
            />
          </div>

          {/* Free Play / Unlock All Stages */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-xs font-medium">Free Play (Unlock All)</div>
              <div className="font-mono text-[10px] text-muted-foreground">
                Bypass star gates on World II ranked stages
              </div>
            </div>
            <Switch
              checked={settings.sandboxUnlocked}
              onCheckedChange={(checked) => {
                soundEngine.playHoverTick(580);
                onUpdateSettings({ sandboxUnlocked: checked });
              }}
              aria-label="Unlock All Stages"
              className="data-unchecked:bg-slate-300 dark:data-unchecked:bg-white/20"
            />
          </div>

          {/* Hitbox Debug Overlay (dev / ?debug=1 only) */}
          {allowDebug && (
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-mono text-xs font-medium">Hitbox Overlay (H)</div>
                <div className="font-mono text-[10px] text-muted-foreground">
                  Show 240Hz collision boxes, FPS &amp; crash heatmap
                </div>
              </div>
              <Switch
                checked={debugOverlay}
                onCheckedChange={(checked) => {
                  soundEngine.playHoverTick(620);
                  onToggleDebugOverlay(checked);
                }}
                aria-label="Toggle Hitbox Overlay"
                className="data-unchecked:bg-slate-300 dark:data-unchecked:bg-white/20"
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
