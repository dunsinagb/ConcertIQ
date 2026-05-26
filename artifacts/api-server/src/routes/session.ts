import { Router, type IRouter } from "express";

const router: IRouter = Router();

// In-memory session store (session metadata only — no API content ever stored)
const sessions = new Map<string, { sessionId: string; createdAt: string; searchCount: number; lastArtistSearched: string | null; lastSearchAt: string | null }>();

function getOrCreate(sessionId: string) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      sessionId,
      createdAt: new Date().toISOString(),
      searchCount: 0,
      lastArtistSearched: null,
      lastSearchAt: null,
    });
  }
  return sessions.get(sessionId)!;
}

export function recordSearch(sessionId: string, artistName: string) {
  const record = getOrCreate(sessionId);
  record.searchCount = (record.searchCount || 0) + 1;
  record.lastArtistSearched = artistName;
  record.lastSearchAt = new Date().toISOString();
}

router.get("/session", async (req, res): Promise<void> => {
  const sessionId = (req.headers["x-session-id"] as string) || "anon";
  const session = getOrCreate(sessionId);
  res.json({ sessionId: session.sessionId, searchCount: session.searchCount });
});

export default router;
