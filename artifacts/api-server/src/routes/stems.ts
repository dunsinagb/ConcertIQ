import { Router, type IRouter } from "express";
import { getStemUrl } from "../services/lalal.js";

const router: IRouter = Router();

router.post("/stems", async (req, res): Promise<void> => {
  const { trackPreviewUrl } = req.body;

  if (!trackPreviewUrl) {
    res.status(400).json({ error: "trackPreviewUrl is required" });
    return;
  }

  try {
    const { vocalUrl } = await getStemUrl(trackPreviewUrl);
    res.json({ vocalUrl });
  } catch {
    res.status(500).json({ error: "Stem unavailable", vocalUrl: null });
  }
});

export default router;
