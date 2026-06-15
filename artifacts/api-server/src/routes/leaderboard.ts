import { Router, type IRouter } from "express";
import { upsertScore, getTopScores } from "../services/leaderboard-store.js";

const router: IRouter = Router();

router.get("/leaderboard/:artist", (req, res): void => {
  const artist = decodeURIComponent(req.params.artist || "").trim();
  if (!artist) { res.status(400).json({ error: "Artist required" }); return; }

  const scores = getTopScores(artist, 10);
  res.json({ artist, scores });
});

router.post("/leaderboard", (req, res): void => {
  const { artist, nickname, score } = req.body as { artist?: string; nickname?: string; score?: unknown };

  if (!artist || typeof artist !== "string" || !artist.trim()) {
    res.status(400).json({ error: "artist is required" }); return;
  }
  if (!nickname || typeof nickname !== "string" || !nickname.trim()) {
    res.status(400).json({ error: "nickname is required" }); return;
  }
  if (typeof score !== "number" || score < 0 || score > 100) {
    res.status(400).json({ error: "score must be 0–100" }); return;
  }
  const nick = nickname.slice(0, 20).trim();
  const entry = upsertScore(artist.trim(), nick, Math.round(score));
  res.json({ ok: true, entry });
});

export default router;
