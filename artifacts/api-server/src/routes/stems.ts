import { Router, type IRouter } from "express";
import { getStemUrl } from "../services/lalal.js";
import { getItunesPreviewUrl } from "../services/itunes.js";
import { getCached, setCached } from "../services/stems-cache.js";

const router: IRouter = Router();

router.post("/stems", async (req, res): Promise<void> => {
  const { trackPreviewUrl, artist, title } = req.body;

  if (!trackPreviewUrl && !(artist && title)) {
    res.status(400).json({ error: "trackPreviewUrl or artist+title is required" });
    return;
  }

  try {
    // Check cache first (only when artist+title are known)
    if (artist && title) {
      const cached = getCached(artist, title);
      if (cached) {
        res.json(cached);
        return;
      }
    }

    // Resolve an audio URL — use provided URL first, otherwise iTunes lookup
    let audioUrl: string | null = trackPreviewUrl || null;
    if (!audioUrl && artist && title) {
      audioUrl = await getItunesPreviewUrl(artist, title);
    }

    if (!audioUrl) {
      console.warn(`[stems] No iTunes preview found for "${artist}" – "${title}"`);
      res.status(422).json({ error: "No preview audio found for this track", vocalUrl: null, instrumentalUrl: null });
      return;
    }
    console.info(`[stems] Found preview for "${title}", uploading to LALAL.AI…`);

    const { vocalUrl, instrumentalUrl } = await getStemUrl(audioUrl);

    // Cache the result whenever we have an artist+title key
    if (artist && title) {
      setCached(artist, title, vocalUrl, instrumentalUrl);
    }

    // Proxy URLs through our server to avoid CORS issues in the browser
    const proxy = (url: string | null) =>
      url ? `/api/audio?url=${encodeURIComponent(url)}` : null;

    res.json({ vocalUrl: proxy(vocalUrl), instrumentalUrl: proxy(instrumentalUrl) });
  } catch {
    res.status(500).json({ error: "Stem unavailable", vocalUrl: null, instrumentalUrl: null });
  }
});

export default router;
