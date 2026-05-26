import { Router, type IRouter } from "express";
import { buildBriefingScript, generateSpeech } from "../services/elevenlabs.js";

const router: IRouter = Router();

router.post("/briefing", async (req, res): Promise<void> => {
  const { songTitle, artist, mood, energy, nextSong } = req.body;

  if (!songTitle || !artist || !mood || energy === undefined) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const script = buildBriefingScript({ songTitle, artist, mood, energy: Number(energy), nextSong });

  // Try to generate audio, fall back to returning text script
  try {
    const audioBuffer = await generateSpeech(script);
    res.set("Content-Type", "audio/mpeg");
    res.send(audioBuffer);
  } catch {
    // Fall back: return the script as JSON so frontend can display it
    res.json({ script, audioAvailable: false });
  }
});

export default router;
