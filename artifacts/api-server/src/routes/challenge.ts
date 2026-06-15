import { Router, type IRouter } from "express";
import { getCurrentWeek } from "../services/leaderboard-store.js";

const CHALLENGE_ARTISTS = [
  "Taylor Swift",
  "Billie Eilish",
  "The Weeknd",
  "Kendrick Lamar",
  "Coldplay",
  "Arctic Monkeys",
  "Olivia Rodrigo",
];

function weekOfYear(date = new Date()): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(
    ((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7
  );
}

function daysUntilSunday(): number {
  const now = new Date();
  const day = now.getDay();
  return day === 0 ? 0 : 7 - day;
}

const router: IRouter = Router();

router.get("/challenge", (_req, res): void => {
  const week = weekOfYear();
  const artist = CHALLENGE_ARTISTS[week % CHALLENGE_ARTISTS.length];
  const weekLabel = getCurrentWeek();
  const daysLeft = daysUntilSunday();

  res.json({ artist, weekLabel, daysLeft });
});

export default router;
