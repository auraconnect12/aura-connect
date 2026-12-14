"use client";

import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet";
import { formatReadableDateKey, getUtcDateKey } from "./engine/prng";
import type { StudioTheme } from "./engine/canvas-utils";
import type { RelayMode } from "./games/relay/relay-engine";

export interface LeaderboardRow {
  id: string;
  playerName: string;
  score: number;
  metricPrimary: string;
  metricSecondary: string;
  dateKey: string;
}

interface LeaderboardDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  game: "relay" | "cadence";
  mode: RelayMode;
  theme: StudioTheme;
  refreshToken: number;
  onSelectFilter: (game: "relay" | "cadence", mode: RelayMode) => void;
}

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
  const [loading, setLoading] = React.useState(false);
  const dateKey = getUtcDateKey();
  const isDark = theme === "obsidian";

  React.useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    const effectiveMode = game === "cadence" ? "endless" : mode;
    fetch(
      `/api/play/scores?game=${encodeURIComponent(game)}&mode=${encodeURIComponent(
        effectiveMode
      )}&dateKey=${encodeURIComponent(dateKey)}`
    )
      .then((r) => r.json())
      .then((data: { scores?: LeaderboardRow[] }) => {
        if (active) setRows(data.scores ?? []);
      })
      .catch(() => {
        if (active) setRows([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, game, mode, dateKey, refreshToken]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className={`w-full sm:max-w-md border-l ${
          isDark
            ? "bg-[#0F1523] border-white/12 text-[#F4F7FA]"
            : "bg-white border-[#0F1523]/12 text-[#0F1523]"
        }`}
      >
        <SheetHeader className="pb-4 border-b border-current/10">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#17ACBA]">
            Aura Lounge · Global Standings
          </span>
          <SheetTitle
            className={`font-heading text-xl font-bold ${
              isDark ? "text-white" : "text-[#0F1523]"
            }`}
          >
            Leaderboard
          </SheetTitle>
          <SheetDescription
            className={`text-xs ${isDark ? "text-white/60" : "text-[#0F1523]/60"}`}
          >
            Verified top shifts logged in Aura Lounge.
          </SheetDescription>
        </SheetHeader>

        {/* Filter Controls */}
        <div className="px-4 pt-4 space-y-2.5">
          <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => onSelectFilter("relay", "daily")}
              className={`rounded-lg px-2.5 py-2 font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                game === "relay" && mode === "daily"
                  ? "bg-[#17ACBA] text-white"
                  : isDark
                    ? "bg-white/6 text-white/70 hover:bg-white/12"
                    : "bg-[#F4F6F9] text-[#0F1523]/70 hover:bg-[#0F1523]/10"
              }`}
            >
              Dash Stages
            </button>
            <button
              type="button"
              onClick={() => onSelectFilter("relay", "endless")}
              className={`rounded-lg px-2.5 py-2 font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                game === "relay" && mode === "endless"
                  ? "bg-[#17ACBA] text-white"
                  : isDark
                    ? "bg-white/6 text-white/70 hover:bg-white/12"
                    : "bg-[#F4F6F9] text-[#0F1523]/70 hover:bg-[#0F1523]/10"
              }`}
            >
              Dash Endless
            </button>
            <button
              type="button"
              onClick={() => onSelectFilter("cadence", "endless")}
              className={`rounded-lg px-2.5 py-2 font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                game === "cadence"
                  ? "bg-[#17ACBA] text-white"
                  : isDark
                    ? "bg-white/6 text-white/70 hover:bg-white/12"
                    : "bg-[#F4F6F9] text-[#0F1523]/70 hover:bg-[#0F1523]/10"
              }`}
            >
              Cadence
            </button>
          </div>

          {game === "relay" && mode === "daily" && (
            <p
              className={`font-mono text-[10px] uppercase tracking-wider ${
                isDark ? "text-white/45" : "text-[#0F1523]/45"
              }`}
            >
              Seed Date: {formatReadableDateKey(dateKey)} (UTC)
            </p>
          )}
        </div>

        {/* Standings List */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {loading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-12 rounded-xl animate-pulse ${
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
                  : "border-[#0F1523]/15 text-[#0F1523]/55"
              }`}
            >
              <p className="font-mono text-xs uppercase tracking-wider mb-1">
                No shifts logged yet
              </p>
              <p className="text-xs opacity-80">
                Complete a run to set the opening benchmark on the board.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {rows.map((row, idx) => (
                <div
                  key={row.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                    idx === 0
                      ? "border-[#17ACBA]/45 bg-[#17ACBA]/10"
                      : isDark
                        ? "border-white/10 bg-white/[0.03]"
                        : "border-[#0F1523]/8 bg-[#F7F8FA]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-mono text-xs font-bold w-6 text-center ${
                        idx === 0
                          ? "text-[#17ACBA]"
                          : isDark
                            ? "text-white/50"
                            : "text-[#0F1523]/45"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-semibold truncate">
                        {row.playerName}
                      </div>
                      <div
                        className={`font-mono text-[10px] truncate ${
                          isDark ? "text-white/50" : "text-[#0F1523]/55"
                        }`}
                      >
                        {[row.metricPrimary, row.metricSecondary]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono text-sm font-bold text-[#17ACBA] shrink-0">
                    {row.score.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
