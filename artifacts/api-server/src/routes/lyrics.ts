import { Router, type IRouter } from "express";
import { getSyncedLyrics } from "../services/musixmatch.js";

const router: IRouter = Router();

router.get("/lyrics/:trackId", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.trackId) ? req.params.trackId[0] : req.params.trackId;
  try {
    const lines = await getSyncedLyrics(rawId);
    res.json({ lines });
  } catch {
    res.status(500).json({ error: "Lyrics unavailable", lines: [] });
  }
});

export default router;
