import { Router, type IRouter } from "express";

const router: IRouter = Router();

// Proxy external audio so the browser can play it without CORS issues.
// Usage: GET /api/audio?url=<encoded_url>
router.get("/audio", async (req, res): Promise<void> => {
  const url = req.query.url as string | undefined;

  if (!url) {
    res.status(400).json({ error: "url query param required" });
    return;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(url);
    new URL(decoded); // validates it's a proper URL
  } catch {
    res.status(400).json({ error: "Invalid url" });
    return;
  }

  try {
    const upstream = await fetch(decoded, {
      headers: { "User-Agent": "ConcertIQ/1.0" },
    });

    if (!upstream.ok) {
      res.status(upstream.status).json({ error: "Upstream fetch failed" });
      return;
    }

    const contentType = upstream.headers.get("content-type") ?? "audio/mp4";
    const contentLength = upstream.headers.get("content-length");

    res.setHeader("Content-Type", contentType);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "public, max-age=3600");
    if (contentLength) res.setHeader("Content-Length", contentLength);

    // Stream body directly to response
    const reader = upstream.body!.getReader();
    const pump = async () => {
      while (true) {
        const { done, value } = await reader.read();
        if (done) { res.end(); break; }
        const ok = res.write(value);
        if (!ok) await new Promise(r => res.once("drain", r));
      }
    };
    await pump();
  } catch (err) {
    console.error("[audio-proxy] error:", err);
    if (!res.headersSent) res.status(502).json({ error: "Proxy error" });
  }
});

export default router;
