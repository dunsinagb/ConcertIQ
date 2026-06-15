import { Router, type IRouter } from "express";
import { getStemUrl } from "../services/lalal.js";
import { getItunesPreviewUrl } from "../services/itunes.js";

const router: IRouter = Router();

router.post("/stems", async (req, res): Promise<void> => {
  const { trackPreviewUrl, artist, title } = req.body;

  if (!trackPreviewUrl && !(artist && title)) {
    res.status(400).json({ error: "trackPreviewUrl or artist+title is required" });
    return;
  }

  try {
    // Resolve an audio URL — use provided URL first, otherwise iTunes lookup
    let audioUrl: string | null = trackPreviewUrl || null;
    if (!audioUrl && artist && title) {
      audioUrl = await getItunesPreviewUrl(artist, title);
    }

    if (!audioUrl) {
      res.status(422).json({ error: "No preview audio found for this track", vocalUrl: null });
      return;
    }

    const { vocalUrl, instrumentalUrl } = await getStemUrl(audioUrl);
    res.json({ vocalUrl, instrumentalUrl });
  } catch {
    res.status(500).json({ error: "Stem unavailable", vocalUrl: null, instrumentalUrl: null });
  }
});

export default router;
