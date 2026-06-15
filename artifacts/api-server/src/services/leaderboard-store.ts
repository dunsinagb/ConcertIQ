import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.resolve(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "leaderboard.json");

interface Entry {
  id: string;
  artist: string;
  nickname: string;
  score: number;
  week: string;
  submittedAt: string;
}

function getWeekLabel(date = new Date()): string {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  const weekNum = 1 + Math.round(
    ((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7
  );
  return `${d.getFullYear()}-W${String(weekNum).padStart(2, "0")}`;
}

function load(): Entry[] {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(FILE)) return [];
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as Entry[];
  } catch {
    return [];
  }
}

function save(entries: Entry[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(entries, null, 2), "utf8");
  } catch (err) {
    console.error("leaderboard-store: write failed", err);
  }
}

export function getCurrentWeek(): string {
  return getWeekLabel();
}

export function upsertScore(artist: string, nickname: string, score: number): Entry {
  const entries = load();
  const week = getWeekLabel();
  const key = `${artist.toLowerCase()}|${nickname.toLowerCase()}|${week}`;

  const idx = entries.findIndex(
    e =>
      e.artist.toLowerCase() === artist.toLowerCase() &&
      e.nickname.toLowerCase() === nickname.toLowerCase() &&
      e.week === week
  );

  const entry: Entry = {
    id: key,
    artist,
    nickname,
    score,
    week,
    submittedAt: new Date().toISOString(),
  };

  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }

  save(entries);
  return entry;
}

export function getTopScores(artist: string, limit = 10): Entry[] {
  const week = getWeekLabel();
  const entries = load();
  return entries
    .filter(e => e.artist.toLowerCase() === artist.toLowerCase() && e.week === week)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
