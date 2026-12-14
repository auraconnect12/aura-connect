import { NextResponse } from "next/server";
import { getTopPlayScores, insertPlayScore } from "@workspace/db";

const VALID_GAMES = new Set(["relay", "cadence"]);
const VALID_MODES = new Set(["daily", "endless"]);

const lastSubmitByIp = new Map<string, number>();

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const game = searchParams.get("game") || "relay";
    const mode = searchParams.get("mode") || "daily";
    const dateKey =
      searchParams.get("dateKey") || new Date().toISOString().slice(0, 10);

    if (!VALID_GAMES.has(game) || !VALID_MODES.has(mode)) {
      return NextResponse.json(
        { error: "Invalid query parameters." },
        { status: 400 }
      );
    }

    const rows = await getTopPlayScores({ game, mode, dateKey, limit: 15 });
    return NextResponse.json({ scores: rows });
  } catch (error) {
    console.error("[play/scores GET]", error);
    return NextResponse.json({ scores: [] }, { status: 200 });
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

    const body = (await req.json()) as {
      game?: string;
      mode?: string;
      dateKey?: string;
      playerName?: string;
      score?: number;
      metricPrimary?: string;
      metricSecondary?: string;
      durationSec?: number;
    };

    const game = String(body.game || "").trim();
    const mode = String(body.mode || "daily").trim();
    const dateKey =
      typeof body.dateKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dateKey)
        ? body.dateKey
        : new Date().toISOString().slice(0, 10);

    const playerName = String(body.playerName || "")
      .replace(/[^a-zA-Z0-9 ._-]/g, "")
      .trim()
      .slice(0, 16);

    const score = Math.floor(Number(body.score || 0));
    const durationSec = Math.max(1, Math.floor(Number(body.durationSec || 1)));

    if (!VALID_GAMES.has(game) || !VALID_MODES.has(mode)) {
      return NextResponse.json({ error: "Invalid game or mode." }, { status: 400 });
    }
    if (playerName.length < 2) {
      return NextResponse.json(
        { error: "Name must be 2–16 letters or numbers." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(score) || score <= 0 || score > 250000) {
      return NextResponse.json({ error: "Invalid score value." }, { status: 400 });
    }

    const maxPlausible =
      game === "relay" ? durationSec * 120 + 600 : durationSec * 650 + 2000;
    if (score > maxPlausible) {
      return NextResponse.json(
        { error: "Score outside plausible bounds." },
        { status: 400 }
      );
    }

    const id = `ps_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    await insertPlayScore({
      id,
      game,
      mode,
      dateKey,
      playerName,
      score,
      metricPrimary: String(body.metricPrimary || "").slice(0, 32),
      metricSecondary: String(body.metricSecondary || "").slice(0, 32),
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
