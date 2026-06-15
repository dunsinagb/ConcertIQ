import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import sessionRouter from "./session.js";
import searchRouter from "./search.js";
import lyricsRouter from "./lyrics.js";
import briefingRouter from "./briefing.js";
import stemsRouter from "./stems.js";
import audioRouter from "./audio.js";
import leaderboardRouter from "./leaderboard.js";
import challengeRouter from "./challenge.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(sessionRouter);
router.use(searchRouter);
router.use(lyricsRouter);
router.use(briefingRouter);
router.use(stemsRouter);
router.use(audioRouter);
router.use(leaderboardRouter);
router.use(challengeRouter);

export default router;
