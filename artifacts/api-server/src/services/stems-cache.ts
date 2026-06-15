import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.resolve(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "stems-cache.json");

const TTL_MS = 24 * 60 * 60 * 1000;

interface CacheEntry {
  key: string;
  vocalUrl: string | null;
  instrumentalUrl: string | null;
  cachedAt: string;
}

type CacheMap = Record<string, CacheEntry>;

function cacheKey(artist: string, title: string): string {
  return `${artist.trim().toLowerCase()}|${title.trim().toLowerCase()}`;
}

function load(): CacheMap {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(FILE)) return {};
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as CacheMap;
  } catch {
    return {};
  }
}

function save(map: CacheMap): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(map, null, 2), "utf8");
  } catch (err) {
    console.error("[stems-cache] write failed", err);
  }
}

export function getCached(
  artist: string,
  title: string
): { vocalUrl: string | null; instrumentalUrl: string | null } | null {
  const map = load();
  const key = cacheKey(artist, title);
  const entry = map[key];
  if (!entry) return null;

  const age = Date.now() - new Date(entry.cachedAt).getTime();
  if (age > TTL_MS) {
    console.info(`[stems-cache] Stale entry for "${artist} – ${title}", will reprocess`);
    return null;
  }

  console.info(`[stems-cache] Cache hit for "${artist} – ${title}"`);
  return { vocalUrl: entry.vocalUrl, instrumentalUrl: entry.instrumentalUrl };
}

export function setCached(
  artist: string,
  title: string,
  vocalUrl: string | null,
  instrumentalUrl: string | null
): void {
  const map = load();
  const key = cacheKey(artist, title);
  map[key] = { key, vocalUrl, instrumentalUrl, cachedAt: new Date().toISOString() };
  save(map);
  console.info(`[stems-cache] Cached stems for "${artist} – ${title}"`);
}
