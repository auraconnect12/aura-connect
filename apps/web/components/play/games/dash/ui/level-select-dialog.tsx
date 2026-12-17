"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Award01Icon,
  CubeIcon,
  LockIcon,
  PlayIcon,
  Rocket01Icon,
  Settings02Icon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@workspace/ui/components/carousel";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Progress } from "@workspace/ui/components/progress";
import { cn } from "@/lib/utils";
import type { StudioTheme } from "../../../engine/canvas-utils";
import { soundEngine } from "../../../engine/sound-engine";
import type { DashStageConfig, DashStageId } from "../dash-levels";
import {
  computeTotalStars,
  getStageSaveEntry,
  isStageUnlocked,
  type DashSaveV2,
} from "../save/save-data";

type WorldTabValue = "all" | "world1" | "world2" | "arcade";

interface LevelSelectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  theme: StudioTheme;
  stages: DashStageConfig[];
  selectedStageId: DashStageId;
  saveData: DashSaveV2;
  onSelectStage: (stageId: DashStageId) => void;
  onStartStage: (stageId: DashStageId, practiceMode: boolean) => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
}

function formatDuration(sec?: number): string {
  if (!sec || sec <= 0) return "∞";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function difficultyBadgeStyle(diff: DashStageConfig["difficulty"]): string {
  switch (diff) {
    case "Easy":
      return "border-[#17ACBA]/45 bg-[#17ACBA]/15 text-[#17ACBA]";
    case "Normal":
      return "border-sky-500/45 bg-sky-500/15 text-sky-400";
    case "Hard":
      return "border-indigo-500/45 bg-indigo-500/15 text-indigo-400";
    case "Harder":
      return "border-amber-500/45 bg-amber-500/15 text-amber-400";
    case "Insane":
      return "border-rose-500/45 bg-rose-500/15 text-rose-400";
    case "Extreme":
      return "border-fuchsia-500/45 bg-fuchsia-500/15 text-fuchsia-400";
    default:
      return "border-teal-500/45 bg-teal-500/15 text-teal-400";
  }
}

export function LevelSelectDialog({
  open,
  onOpenChange,
  theme,
  stages,
  selectedStageId,
  saveData,
  onSelectStage,
  onStartStage,
  onOpenLeaderboard,
  onOpenSettings,
}: LevelSelectDialogProps) {
  const isDark = theme === "obsidian";
  const [worldTab, setWorldTab] = React.useState<WorldTabValue>("all");
  const [api, setApi] = React.useState<CarouselApi | undefined>(undefined);
  const [slideIdx, setSlideIdx] = React.useState(0);

  const totalStars = React.useMemo(() => computeTotalStars(saveData), [saveData]);

  const filteredStages = React.useMemo(() => {
    if (worldTab === "all") return stages;
    if (worldTab === "world1") return stages.filter((s) => (s.world ?? 1) === 1);
    if (worldTab === "world2") return stages.filter((s) => s.world === 2 || s.world === 3);
    return stages.filter((s) => s.world === "arcade");
  }, [stages, worldTab]);

  // Keep active slide synchronized cleanly when dialog opens or world tab changes
  React.useEffect(() => {
    if (!open || !api || filteredStages.length === 0) return;
    const matchIndex = Math.max(
      0,
      filteredStages.findIndex((s) => s.id === selectedStageId)
    );
    api.scrollTo(matchIndex, true);
    setSlideIdx(matchIndex);
  }, [open, api, filteredStages, selectedStageId]);

  React.useEffect(() => {
    if (!api) return;
    const handleSelect = () => {
      const idx = api.selectedScrollSnap();
      setSlideIdx(idx);
      const st = filteredStages[idx];
      if (st && st.id !== selectedStageId) {
        soundEngine.playSliderTick();
        onSelectStage(st.id);
      }
    };
    api.on("select", handleSelect);
    return () => {
      api.off("select", handleSelect);
    };
  }, [api, filteredStages, selectedStageId, onSelectStage]);

  const currentSlideStage =
    filteredStages[slideIdx] ??
    filteredStages[0] ??
    stages.find((s) => s.id === selectedStageId) ??
    stages[0]!;
  const isCurrentUnlocked = isStageUnlocked(
    saveData,
    currentSlideStage.requiredStars ?? 0
  );

  // Allow Left/Right arrow navigation anywhere inside the open dialog (except tabstrip)
  React.useEffect(() => {
    if (!open || !api) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const inTabStrip =
        document.activeElement instanceof HTMLElement &&
        Boolean(document.activeElement.closest('[data-slot="tabs-list"]'));
      if (inTabStrip) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        soundEngine.playSliderTick();
        api.scrollPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        soundEngine.playSliderTick();
        api.scrollNext();
      } else if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === "0" ? 9 : Number(e.key) - 1;
        if (idx >= 0 && idx < filteredStages.length) {
          e.preventDefault();
          soundEngine.playSliderTick();
          api.scrollTo(idx);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, api]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          isDark && "dark",
          "flex flex-col w-[calc(100vw-1.5rem)] sm:w-full sm:max-w-2xl min-w-0 max-h-[90dvh] overflow-y-auto overflow-x-hidden p-4 sm:p-6 gap-3.5 sm:gap-4 border-border bg-popover text-popover-foreground shadow-2xl"
        )}
      >
        <DialogHeader className="gap-1.5 pr-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              Stage Navigator · Sector Select
            </span>
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary" className="font-mono text-[10px] gap-1">
                <HugeiconsIcon icon={StarIcon} className="text-amber-400" strokeWidth={2} />
                <span>{totalStars} Stars</span>
              </Badge>
              {saveData.settings.sandboxUnlocked && (
                <Badge variant="outline" className="font-mono text-[10px] text-primary border-primary/40">
                  Free Play
                </Badge>
              )}
            </div>
          </div>
          <DialogTitle className="font-heading text-xl sm:text-2xl font-bold tracking-tight">
            Select Stage
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Swipe or use Left / Right keys to preview sectors, coins, and timing targets.
          </DialogDescription>
        </DialogHeader>

        {/* World Filter Tabs */}
        <Tabs
          value={worldTab}
          onValueChange={(val) => {
            soundEngine.playHoverTick(580);
            setWorldTab(val as WorldTabValue);
          }}
          className="w-full min-w-0 gap-3"
        >
          <TabsList className="grid w-full min-w-0 grid-cols-4 h-auto p-1">
            <TabsTrigger value="all" className="min-w-0 truncate px-1.5 sm:px-3 font-mono text-[10px] sm:text-[11px] py-1.5">
              All ({stages.length})
            </TabsTrigger>
            <TabsTrigger value="world1" className="min-w-0 truncate px-1.5 sm:px-3 font-mono text-[10px] sm:text-[11px] py-1.5">
              World I
            </TabsTrigger>
            <TabsTrigger value="world2" className="min-w-0 truncate px-1.5 sm:px-3 font-mono text-[10px] sm:text-[11px] py-1.5">
              World II
            </TabsTrigger>
            <TabsTrigger value="arcade" className="min-w-0 truncate px-1.5 sm:px-3 font-mono text-[10px] sm:text-[11px] py-1.5">
              Arcade
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Embla Stage Carousel */}
        <Carousel
          setApi={setApi}
          opts={{ align: "center", loop: false }}
          className="w-full min-w-0 overflow-hidden"
        >
          <CarouselContent>
            {filteredStages.map((stage) => {
              const entry = getStageSaveEntry(saveData, stage.id);
              const unlocked = isStageUnlocked(saveData, stage.requiredStars ?? 0);
              const isEndless = stage.id === "endless";
              const bestValue = isEndless ? saveData.endlessBest : entry.bestPct;
              const skyTop = isDark ? stage.biome.skyTopDark : stage.biome.skyTopLight;
              const skyMid = isDark ? stage.biome.skyMidDark : stage.biome.skyMidLight;
              const ridgeFill = isDark ? stage.biome.mountainDark : stage.biome.mountainLight;

              return (
                <CarouselItem key={stage.id}>
                  <div
                    className={cn(
                      "rounded-2xl border overflow-hidden transition-colors",
                      isDark ? "border-white/12 bg-[#0F1523]/95" : "border-[#0F1523]/12 bg-[#F8FAFC]"
                    )}
                  >
                    {/* Biome Preview Vista Header */}
                    <div
                      className="relative h-28 sm:h-32 overflow-hidden flex flex-col justify-between p-4"
                      style={{
                        background: `linear-gradient(180deg, ${skyTop} 0%, ${skyMid} 70%, ${stage.biome.accent}22 100%)`,
                      }}
                    >
                      {/* Architectural Mountain Horizon Silhouette */}
                      <svg
                        viewBox="0 0 400 80"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full opacity-90"
                        aria-hidden="true"
                      >
                        <path
                          d="M0,80 L0,52 L55,22 L115,48 L175,16 L245,54 L310,24 L365,44 L400,28 L400,80 Z"
                          fill={ridgeFill}
                        />
                        <line
                          x1="0"
                          y1="79"
                          x2="400"
                          y2="79"
                          stroke={stage.biome.accent}
                          strokeWidth="2"
                        />
                      </svg>

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-flex h-7 min-w-7 px-1.5 items-center justify-center rounded-lg font-mono text-xs font-bold text-white shadow-xs"
                            style={{ backgroundColor: stage.biome.accent }}
                          >
                            {stage.code}
                          </span>
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-mono text-[10px] uppercase tracking-wider",
                              difficultyBadgeStyle(stage.difficulty)
                            )}
                          >
                            {stage.difficulty}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-1.5 font-mono text-[10px]">
                          <span
                            className={cn(
                              "rounded-md px-2 py-0.5 backdrop-blur-sm border",
                              isDark
                                ? "bg-black/35 border-white/12 text-white/80"
                                : "bg-white/80 border-[#0F1523]/12 text-[#0F1523]/80"
                            )}
                          >
                            {stage.bpm} BPM
                          </span>
                          <span
                            className={cn(
                              "rounded-md px-2 py-0.5 backdrop-blur-sm border",
                              isDark
                                ? "bg-black/35 border-white/12 text-white/80"
                                : "bg-white/80 border-[#0F1523]/12 text-[#0F1523]/80"
                            )}
                          >
                            {formatDuration(stage.durationSec)}
                          </span>
                        </div>
                      </div>

                      <div className="relative z-10 flex items-end justify-between gap-2">
                        <div className="text-foreground">
                          <div className="font-mono text-[9px] uppercase tracking-[0.18em] opacity-75">
                            {stage.biome.label}
                          </div>
                          <h3 className="font-heading text-xl sm:text-2xl font-bold tracking-wide leading-none mt-0.5">
                            {stage.name}
                          </h3>
                        </div>

                        {!isEndless && (
                          <div className="flex items-center gap-1 rounded-lg bg-black/25 px-2 py-1 backdrop-blur-xs">
                            {[1, 2, 3].map((starIdx) => {
                              const lit = entry.stars >= starIdx;
                              return (
                                <HugeiconsIcon
                                  key={starIdx}
                                  icon={StarIcon}
                                  className={cn(
                                    "size-3.5",
                                    lit ? "text-amber-400" : "text-white/25"
                                  )}
                                  strokeWidth={2}
                                />
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stage Details & Progression */}
                    <div className="p-4 flex flex-col gap-3">
                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                        {stage.subtitle}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {(stage.featuredVehicles ?? ["cube"]).map((veh) => (
                            <span
                              key={veh}
                              className="inline-flex items-center gap-1 rounded-md border border-border bg-background/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
                            >
                              <HugeiconsIcon
                                icon={veh === "ship" ? Rocket01Icon : CubeIcon}
                                className="size-3"
                                strokeWidth={2}
                              />
                              <span>
                                {veh === "ship"
                                  ? "Rocket"
                                  : veh === "ufo"
                                    ? "UFO"
                                    : veh.charAt(0).toUpperCase() + veh.slice(1)}
                              </span>
                            </span>
                          ))}
                        </div>

                        {!isEndless && (
                          <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                            <span>Coins</span>
                            <div className="flex items-center gap-1">
                              {entry.coins.map((got, idx) => (
                                <span
                                  key={idx}
                                  className={cn(
                                    "size-2.5 rounded-full border transition-colors",
                                    got
                                      ? "border-amber-400 bg-amber-400"
                                      : "border-muted-foreground/40 bg-transparent"
                                  )}
                                  title={got ? `Coin ${idx + 1} collected` : `Coin ${idx + 1} uncollected`}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Progress + Practice Row */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span className="text-muted-foreground">
                            {isEndless ? "Best Distance" : "Normal Best"}
                          </span>
                          <div className="flex items-center gap-2.5">
                            {entry.practiceBestPct > 0 && !isEndless && (
                              <span className="text-[10px] text-teal-700 dark:text-teal-400">
                                PRAC {entry.practiceBestPct}%
                              </span>
                            )}
                            <span className="font-bold text-primary">
                              {isEndless ? `${bestValue}m` : `${bestValue}%`}
                            </span>
                          </div>
                        </div>
                        {!isEndless && (
                          <Progress value={entry.bestPct} className="w-full" />
                        )}
                      </div>

                      {/* Ranked Lock Status Banner */}
                      {!unlocked && (
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 font-mono text-[11px] text-amber-700 dark:text-amber-400">
                          <div className="flex items-center gap-2">
                            <HugeiconsIcon icon={LockIcon} className="size-3.5 shrink-0" strokeWidth={2} />
                            <span>
                              Ranked requires {stage.requiredStars}★ ({totalStars}/{stage.requiredStars})
                            </span>
                          </div>
                          <span className="text-[10px] opacity-80 hidden sm:inline">
                            Practice unlocked
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </CarouselItem>
              );
            })}
          </CarouselContent>

          {/* Slide Pagination Row (Zero Overlap on Card Content) */}
          <div className="flex items-center justify-between gap-3 pt-3">
            <CarouselPrevious
              onClick={() => {
                soundEngine.playSliderTick();
                api?.scrollPrev();
              }}
              className="static translate-y-0 my-0 size-8 shrink-0 rounded-full border-border bg-background text-foreground hover:bg-muted"
            />

            <div className="flex items-center justify-center gap-1.5">
              {filteredStages.map((st, idx) => {
                const active = idx === slideIdx;
                return (
                  <button
                    key={st.id}
                    type="button"
                    aria-label={`Jump to ${st.name}`}
                    onClick={() => {
                      soundEngine.playSliderTick();
                      api?.scrollTo(idx);
                    }}
                    className={cn(
                      "h-1.5 rounded-full transition-all cursor-pointer",
                      active
                        ? "w-6 bg-primary"
                        : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                    )}
                  />
                );
              })}
            </div>

            <CarouselNext
              onClick={() => {
                soundEngine.playSliderTick();
                api?.scrollNext();
              }}
              className="static translate-y-0 my-0 size-8 shrink-0 rounded-full border-border bg-background text-foreground hover:bg-muted"
            />
          </div>
        </Carousel>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 pt-1 min-w-0">
          <Button
            type="button"
            disabled={!isCurrentUnlocked}
            onClick={() => {
              onStartStage(currentSlideStage.id, false);
              onOpenChange(false);
            }}
            className="flex-1 min-w-[130px] h-10 rounded-xl font-semibold gap-2"
          >
            <HugeiconsIcon
              icon={isCurrentUnlocked ? PlayIcon : LockIcon}
              data-icon="inline-start"
              strokeWidth={2}
            />
            <span className="truncate">
              {isCurrentUnlocked
                ? `Play ${currentSlideStage.name}`
                : `Requires ${currentSlideStage.requiredStars ?? 0}★`}
            </span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onStartStage(currentSlideStage.id, true);
              onOpenChange(false);
            }}
            className="h-10 rounded-xl font-mono text-xs border-teal-500/45 text-teal-600 dark:text-teal-400 hover:bg-teal-500/10"
          >
            Practice
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onOpenLeaderboard}
            aria-label="Global Leaderboard"
            title="Global Leaderboard"
            className="h-10 w-10 rounded-xl text-foreground shrink-0"
          >
            <HugeiconsIcon icon={Award01Icon} strokeWidth={1.8} />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onOpenSettings}
            aria-label="Dash Settings"
            title="Settings"
            className="h-10 w-10 rounded-xl text-foreground shrink-0"
          >
            <HugeiconsIcon icon={Settings02Icon} strokeWidth={1.8} />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
