"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Award01Icon,
  ChampionIcon,
  CrownIcon,
  StarIcon,
} from "@hugeicons/core-free-icons";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet";
import { Input } from "@workspace/ui/components/input";
import { formatReadableDateKey, getUtcDateKey } from "./engine/prng";
import type { StudioTheme } from "./engine/canvas-utils";
import type {
  PlayLeaderboardGame,
  PlayLeaderboardMode,
} from "@/lib/play-score-validation";
import { DASH_STAGES } from "./games/dash/dash-levels";
import {
  computeTotalStars,
  loadDashSave,
  type DashSaveV2,
} from "./games/dash/save/save-data";

export interface LeaderboardRow {
  id: string;
  playerName: string;
  score: number;
  metricPrimary: string;
  metricSecondary: string;
  dateKey: string;
}

export interface MyStanding {
  id: string;
  rank: number;
  playerName: string;
  score: number;
  metricPrimary: string;
  metricSecondary: string;
  dateKey: string;
}

interface LeaderboardApiResponse {
  scores?: LeaderboardRow[];
  totalCount?: number;
  hasMore?: boolean;
  nextOffset?: number | null;
  myStanding?: MyStanding | null;
}

interface LeaderboardDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  game: PlayLeaderboardGame;
  mode: PlayLeaderboardMode;
  theme: StudioTheme;
  refreshToken: number;
  onSelectFilter: (game: PlayLeaderboardGame, mode: PlayLeaderboardMode) => void;
}

const PAGE_SIZE = 20;

export function LeaderboardDrawer({
  open,
  onOpenChange,
  game,
  mode,
  theme,
  refreshToken,
  onSelectFilter,
}: LeaderboardDrawerProps) {
  const [rows, setRows] = React.useState<LeaderboardRow[]>([]);
  const [totalCount, setTotalCount] = React.useState(0);
  const [hasMore, setHasMore] = React.useState(false);
  const [nextOffset, setNextOffset] = React.useState<number | null>(null);
  const [myStanding, setMyStanding] = React.useState<MyStanding | null>(null);
  const [loadingInitial, setLoadingInitial] = React.useState(false);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [playerQuery, setPlayerQuery] = React.useState("");
  const [appliedPlayer, setAppliedPlayer] = React.useState("");
  const [localSave, setLocalSave] = React.useState<DashSaveV2 | null>(null);

  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const loadMoreSentinelRef = React.useRef<HTMLDivElement | null>(null);

  const dateKey = getUtcDateKey();
  const isDark = theme === "obsidian";
  // Pulse & Cadence are hidden — scope active standings to Dash cleanly
  const activeGame: PlayLeaderboardGame = game === "cadence" ? "dash" : game;
  const activeMode: PlayLeaderboardMode = game === "cadence" ? "stage" : mode;

  // Sync player identity & local trophy stats whenever drawer opens
  React.useEffect(() => {
    if (!open) return;
    setLocalSave(loadDashSave());
    try {
      const savedName = window.localStorage.getItem("aura_dash_player_name") || "";
      if (savedName) {
        setPlayerQuery(savedName);
        setAppliedPlayer(savedName);
      }
    } catch {
      // ignore storage errors
    }
  }, [open, refreshToken]);

  const fetchBoardPage = React.useCallback(
    async (offsetVal: number, append: boolean, signal?: AbortSignal) => {
      if (append) setLoadingMore(true);
      else setLoadingInitial(true);

      let highlightId = "";
      try {
        highlightId =
          window.localStorage.getItem(`aura_dash_last_id_${activeMode}`) || "";
      } catch {
        highlightId = "";
      }

      try {
        const qs = new URLSearchParams({
          game: activeGame,
          mode: activeMode,
          dateKey,
          limit: String(PAGE_SIZE),
          offset: String(offsetVal),
        });
        if (appliedPlayer) qs.set("playerName", appliedPlayer);
        if (highlightId) qs.set("highlightId", highlightId);

        const res = await fetch(`/api/play/scores?${qs.toString()}`, { signal });
        const data = (await res.json()) as LeaderboardApiResponse;
        if (signal?.aborted) return;

        const nextRows = data.scores ?? [];
        setRows((prev) => {
          if (!append) return nextRows;
          const seen = new Set(prev.map((r) => r.id));
          return [...prev, ...nextRows.filter((r) => !seen.has(r.id))];
        });
        setTotalCount(data.totalCount ?? nextRows.length);
        setHasMore(Boolean(data.hasMore));
        setNextOffset(data.nextOffset ?? null);
        if (!append) {
          setMyStanding(data.myStanding ?? null);
        }
      } catch {
        if (!append && !signal?.aborted) {
          setRows([]);
          setTotalCount(0);
          setHasMore(false);
          setNextOffset(null);
        }
      } finally {
        if (!signal?.aborted) {
          setLoadingInitial(false);
          setLoadingMore(false);
        }
      }
    },
    [activeGame, activeMode, dateKey, appliedPlayer]
  );

  React.useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    fetchBoardPage(0, false, ctrl.signal);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    return () => ctrl.abort();
  }, [open, refreshToken, fetchBoardPage]);

  // Infinite scroll trigger inside scrollable list viewport
  React.useEffect(() => {
    if (!open || !hasMore || loadingMore || loadingInitial || nextOffset === null) {
      return;
    }
    const rootEl = scrollContainerRef.current;
    const sentinel = loadMoreSentinelRef.current;
    if (!rootEl || !sentinel) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !loadingMore && nextOffset !== null) {
          fetchBoardPage(nextOffset, true);
        }
      },
      { root: rootEl, rootMargin: "140px" }
    );
    obs.observe(sentinel);
    return () => obs.disconnect();
  }, [open, hasMore, loadingMore, loadingInitial, nextOffset, fetchBoardPage]);

  const localStats = React.useMemo(() => {
    if (!localSave) {
      return { totalStars: 0, clearedStages: 0, collectedCoins: 0, endlessBest: 0 };
    }
    const mainStages = DASH_STAGES.filter(
      (s) => s.id !== "endless" && s.id !== "daily"
    );
    let clearedStages = 0;
    let collectedCoins = 0;
    for (const st of mainStages) {
      const entry = localSave.stages[st.id];
      if (entry?.completed) clearedStages += 1;
      if (entry?.coins) {
        collectedCoins += entry.coins.filter(Boolean).length;
      }
    }
    return {
      totalStars: computeTotalStars(localSave),
      clearedStages,
      collectedCoins,
      endlessBest: localSave.endlessBest,
    };
  }, [localSave]);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = playerQuery.trim().slice(0, 16);
    setAppliedPlayer(clean);
    if (clean) {
      try {
        window.localStorage.setItem("aura_dash_player_name", clean);
      } catch {
        // ignore
      }
    }
  };

  const percentileText =
    myStanding && totalCount > 0
      ? `Top ${Math.max(1, Math.ceil((myStanding.rank / totalCount) * 100))}%`
      : null;

  const renderRankBadge = (rankNumber: number) => {
    if (rankNumber === 1) {
      return (
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-500 border border-amber-500/40 shrink-0">
          <HugeiconsIcon icon={CrownIcon} className="size-4" strokeWidth={2} />
        </span>
      );
    }
    if (rankNumber === 2) {
      return (
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-slate-400/20 text-slate-400 border border-slate-400/40 shrink-0 font-mono text-xs font-bold">
          02
        </span>
      );
    }
    if (rankNumber === 3) {
      return (
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-orange-600/20 text-orange-500 border border-orange-500/40 shrink-0 font-mono text-xs font-bold">
          03
        </span>
      );
    }
    return (
      <span
        className={`inline-flex size-7 items-center justify-center rounded-lg font-mono text-xs font-bold shrink-0 ${
          rankNumber <= 10
            ? "bg-[#17ACBA]/15 text-[#17ACBA] border border-[#17ACBA]/30"
            : isDark
              ? "bg-white/6 text-white/55"
              : "bg-[#0F1523]/6 text-[#0F1523]/55"
        }`}
      >
        {String(rankNumber).padStart(2, "0")}
      </span>
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className={`flex flex-col h-[100dvh] max-h-[100dvh] !w-[92vw] sm:!w-full sm:!max-w-md overflow-hidden p-0 gap-0 border-l ${
          isDark
            ? "bg-[#0F1523] border-white/12 text-[#F4F7FA]"
            : "bg-white border-[#0F1523]/12 text-[#0F1523]"
        }`}
      >
        {/* Pinned Header */}
        <SheetHeader className="shrink-0 px-4 pt-4 pb-3.5 pr-11 border-b border-current/10">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#17ACBA]">
              Aura Dash · Trophy Room
            </span>
          </div>
          <SheetTitle
            className={`font-heading text-lg sm:text-xl font-bold flex items-center gap-2 ${
              isDark ? "text-white" : "text-[#0F1523]"
            }`}
          >
            <HugeiconsIcon icon={ChampionIcon} className="size-5 text-amber-500" strokeWidth={2} />
            <span>Trophies &amp; Leaderboard</span>
          </SheetTitle>
          <SheetDescription
            className={`text-xs ${isDark ? "text-white/60" : "text-[#0F1523]/60"}`}
          >
            Personal rank lookup, Top 10 elite showcase &amp; infinite record feed.
          </SheetDescription>
        </SheetHeader>

        {/* Pinned Trophy Summary, My Rank Card & Mode Filters */}
        <div className="shrink-0 px-4 pt-3.5 pb-3 space-y-3 border-b border-current/10">
          {/* Local Career Trophies */}
          <div
            className={`grid grid-cols-4 gap-1.5 rounded-xl border p-2.5 font-mono text-center ${
              isDark
                ? "border-white/10 bg-white/[0.03]"
                : "border-[#0F1523]/10 bg-[#F7F8FA]"
            }`}
          >
            <div>
              <div className="text-[9px] uppercase opacity-55">Stars</div>
              <div className="text-xs sm:text-sm font-bold text-amber-500 inline-flex items-center gap-0.5">
                <HugeiconsIcon icon={StarIcon} className="size-3" strokeWidth={2.2} />
                <span>{localStats.totalStars}/30</span>
              </div>
            </div>
            <div>
              <div className="text-[9px] uppercase opacity-55">Clears</div>
              <div className="text-xs sm:text-sm font-bold">
                {localStats.clearedStages}/10
              </div>
            </div>
            <div>
              <div className="text-[9px] uppercase opacity-55">Coins</div>
              <div className="text-xs sm:text-sm font-bold">
                {localStats.collectedCoins}/30
              </div>
            </div>
            <div>
              <div className="text-[9px] uppercase opacity-55">Endless</div>
              <div className="text-xs sm:text-sm font-bold text-[#17ACBA]">
                {localStats.endlessBest}m
              </div>
            </div>
          </div>

          {/* Pinned My Rank Lookup Card */}
          <div
            className={`rounded-xl border p-3 space-y-2 ${
              myStanding
                ? "border-[#17ACBA]/45 bg-[#17ACBA]/10"
                : isDark
                  ? "border-white/10 bg-white/[0.03]"
                  : "border-[#0F1523]/10 bg-[#F7F8FA]"
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-mono">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
                <HugeiconsIcon icon={Award01Icon} className="size-3.5 text-[#17ACBA]" strokeWidth={2} />
                <span>Your Global Rank</span>
              </div>
              {myStanding ? (
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-[#17ACBA] px-2 py-0.5 text-[11px] font-extrabold text-white tabular-nums">
                    #{myStanding.rank} of {totalCount}
                  </span>
                  {percentileText && (
                    <span
                      className={`text-[10px] font-semibold ${
                        isDark ? "text-white/75" : "text-[#0F1523]/75"
                      }`}
                    >
                      {percentileText}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[10px] opacity-60">
                  {totalCount > 0 ? `${totalCount} total records` : "No board entries"}
                </span>
              )}
            </div>

            {myStanding && (
              <div className="flex items-center justify-between gap-2 text-xs font-mono pt-0.5">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{myStanding.playerName}</div>
                  <div className="text-[10px] opacity-70 truncate">
                    {[myStanding.metricPrimary, myStanding.metricSecondary]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </div>
                <div className="text-sm font-extrabold text-[#17ACBA] shrink-0 tabular-nums">
                  {myStanding.score.toLocaleString()}
                </div>
              </div>
            )}

            <form onSubmit={handleLookupSubmit} className="flex items-center gap-1.5 pt-0.5">
              <Input
                type="text"
                maxLength={16}
                value={playerQuery}
                onChange={(e) => setPlayerQuery(e.target.value)}
                placeholder="Find your global rank by name..."
                className={`h-8 text-xs font-mono rounded-lg ${
                  isDark
                    ? "bg-[#0F1523] border-white/15 text-white placeholder:text-white/40"
                    : "bg-white border-[#0F1523]/15 text-[#0F1523]"
                }`}
              />
              <button
                type="submit"
                className="h-8 px-3 rounded-lg bg-[#17ACBA] text-white font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-[#1498A5] transition-colors cursor-pointer shrink-0"
              >
                Find
              </button>
            </form>
          </div>

          {/* 3-Tab Filter Controls (Cadence hidden) */}
          <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => onSelectFilter("dash", "stage")}
              className={`rounded-lg px-2 py-2 font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeMode === "stage"
                  ? "bg-[#17ACBA] text-white"
                  : isDark
                    ? "bg-white/6 text-white/70 hover:bg-white/12"
                    : "bg-[#F4F6F9] text-[#0F1523]/75 hover:bg-[#0F1523]/10"
              }`}
            >
              Stages
            </button>
            <button
              type="button"
              onClick={() => onSelectFilter("dash", "daily")}
              className={`rounded-lg px-2 py-2 font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeMode === "daily"
                  ? "bg-[#17ACBA] text-white"
                  : isDark
                    ? "bg-white/6 text-white/70 hover:bg-white/12"
                    : "bg-[#F4F6F9] text-[#0F1523]/75 hover:bg-[#0F1523]/10"
              }`}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => onSelectFilter("dash", "endless")}
              className={`rounded-lg px-2 py-2 font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeMode === "endless"
                  ? "bg-[#17ACBA] text-white"
                  : isDark
                    ? "bg-white/6 text-white/70 hover:bg-white/12"
                    : "bg-[#F4F6F9] text-[#0F1523]/75 hover:bg-[#0F1523]/10"
              }`}
            >
              Endless
            </button>
          </div>

          {activeMode === "daily" && (
            <p
              className={`font-mono text-[10px] uppercase tracking-wider ${
                isDark ? "text-white/45" : "text-[#0F1523]/55"
              }`}
            >
              Seed Date: {formatReadableDateKey(dateKey)} (UTC)
            </p>
          )}
        </div>

        {/* Scrollable Standings Feed with Incremental Pagination */}
        <div
          ref={scrollContainerRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-3.5"
        >
          {loadingInitial ? (
            <div className="space-y-2.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-13 rounded-xl animate-pulse ${
                    isDark ? "bg-white/6" : "bg-[#0F1523]/6"
                  }`}
                />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <div
              className={`rounded-2xl border border-dashed p-8 text-center ${
                isDark
                  ? "border-white/15 text-white/55"
                  : "border-[#0F1523]/15 text-[#0F1523]/60"
              }`}
            >
              <p className="font-mono text-xs uppercase tracking-wider mb-1">
                No runs logged yet
              </p>
              <p className="text-xs opacity-80">
                Complete a Normal stage run to set the opening benchmark on the board.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest opacity-60 pb-1">
                <span>Top 10 Benchmark</span>
                <span>{totalCount} Total</span>
              </div>

              {rows.map((row, idx) => {
                const rankNumber = idx + 1;
                const isSelf =
                  (myStanding && row.id === myStanding.id) ||
                  (appliedPlayer &&
                    row.playerName.toLowerCase() === appliedPlayer.toLowerCase());

                return (
                  <React.Fragment key={row.id}>
                    {rankNumber === 11 && (
                      <div className="flex items-center gap-2 pt-3 pb-1 font-mono text-[10px] uppercase tracking-widest opacity-60">
                        <span className="h-px flex-1 bg-current/20" />
                        <span>Ranked Contenders (#11+)</span>
                        <span className="h-px flex-1 bg-current/20" />
                      </div>
                    )}

                    <div
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                        isSelf
                          ? "border-[#17ACBA] bg-[#17ACBA]/14 shadow-xs"
                          : rankNumber === 1
                            ? "border-amber-500/45 bg-amber-500/10"
                            : rankNumber <= 3
                              ? isDark
                                ? "border-white/16 bg-white/[0.05]"
                                : "border-[#0F1523]/12 bg-[#F1F5F9]"
                              : isDark
                                ? "border-white/10 bg-white/[0.025]"
                                : "border-[#0F1523]/8 bg-[#F7F8FA]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {renderRankBadge(rankNumber)}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-semibold truncate">
                              {row.playerName}
                            </span>
                            {isSelf && (
                              <span className="rounded bg-[#17ACBA] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white shrink-0">
                                YOU
                              </span>
                            )}
                          </div>
                          <div
                            className={`font-mono text-[10px] truncate ${
                              isDark ? "text-white/50" : "text-[#0F1523]/60"
                            }`}
                          >
                            {[row.metricPrimary, row.metricSecondary]
                              .filter(Boolean)
                              .join(" · ")}
                          </div>
                        </div>
                      </div>
                      <div className="font-mono text-sm font-bold text-[#17ACBA] shrink-0 tabular-nums">
                        {row.score.toLocaleString()}
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}

              {/* Infinite Scroll Sentinel + Manual Fallback Button */}
              {hasMore && (
                <div ref={loadMoreSentinelRef} className="pt-2 pb-4 flex flex-col items-center gap-2">
                  {loadingMore ? (
                    <div
                      className={`h-11 w-full rounded-xl animate-pulse ${
                        isDark ? "bg-white/6" : "bg-[#0F1523]/6"
                      }`}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (nextOffset !== null) fetchBoardPage(nextOffset, true);
                      }}
                      className={`w-full rounded-xl border py-2 font-mono text-[10px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                        isDark
                          ? "border-white/12 text-white/75 hover:bg-white/8"
                          : "border-[#0F1523]/12 text-[#0F1523]/75 hover:bg-[#0F1523]/5"
                      }`}
                    >
                      Load More ({Math.max(0, totalCount - rows.length)} remaining)
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
