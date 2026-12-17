import { NextResponse } from "next/server";
import { getPlayLeaderboardPage, insertPlayScore } from "@workspace/db";
import {
  VALID_PLAY_GAMES,
  VALID_PLAY_MODES,
  validatePlayScoreSubmission,
  type ScoreSubmissionInput,
} from "@/lib/play-score-validation";

const lastSubmitByIp = new Map<string, number>();

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const game = searchParams.get("game") || "dash";
    const mode = searchParams.get("mode") || "stage";
    const dateKey =
      searchParams.get("dateKey") || new Date().toISOString().slice(0, 10);
    const limitRaw = Number(searchParams.get("limit") || 20);
    const offsetRaw = Number(searchParams.get("offset") || 0);
    const limit = Number.isFinite(limitRaw)
      ? Math.min(50, Math.max(5, Math.floor(limitRaw)))
      : 20;
    const offset = Number.isFinite(offsetRaw)
      ? Math.max(0, Math.floor(offsetRaw))
      : 0;
    const playerName = (searchParams.get("playerName") || "").trim().slice(0, 16);
    const highlightId = (searchParams.get("highlightId") || "").trim().slice(0, 64);

    if (!VALID_PLAY_GAMES.has(game) || !VALID_PLAY_MODES.has(mode)) {
      return NextResponse.json(
        { error: "Invalid query parameters." },
        { status: 400 }
      );
    }

    const page = await getPlayLeaderboardPage({
      game,
      mode,
      dateKey,
      limit,
      offset,
      playerName: playerName || undefined,
      highlightId: highlightId || undefined,
    });
    return NextResponse.json(page);
  } catch (error) {
    console.error("[play/scores GET]", error);
    return NextResponse.json(
      {
        scores: [],
        totalCount: 0,
        hasMore: false,
        nextOffset: null,
        myStanding: null,
      },
      { status: 200 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const now = Date.now();
    const prev = lastSubmitByIp.get(ip) || 0;
    if (now - prev < 3500) {
      return NextResponse.json(
        { error: "Please wait a moment before submitting again." },
        { status: 429 }
      );
    }

    // Prune stale rate-limit keys cleanly so map stays bounded
    if (lastSubmitByIp.size > 500) {
      for (const [k, ts] of lastSubmitByIp.entries()) {
        if (now - ts > 60000) lastSubmitByIp.delete(k);
      }
    }

    const body = (await req.json()) as ScoreSubmissionInput;
    const check = validatePlayScoreSubmission(body);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: check.status });
    }

    const id = `ps_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    await insertPlayScore({
      id,
      game: check.data.game,
      mode: check.data.mode,
      dateKey: check.data.dateKey,
      playerName: check.data.playerName,
      score: check.data.score,
      metricPrimary: check.data.metricPrimary,
      metricSecondary: check.data.metricSecondary,
    });

    lastSubmitByIp.set(ip, now);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    console.error("[play/scores POST]", error);
    return NextResponse.json(
      { error: "Could not save score right now." },
      { status: 500 }
    );
  }
}
