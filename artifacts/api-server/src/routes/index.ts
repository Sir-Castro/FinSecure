import { Router, type IRouter } from "express";
import healthRouter from "./health";
import blacklistRouter from "./blacklist";
import patternsRouter from "./patterns";
import alertsRouter from "./alerts";
import clustersRouter from "./clusters";
import institutionsRouter from "./institutions";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(blacklistRouter);
router.use(patternsRouter);
router.use(alertsRouter);
router.use(clustersRouter);
router.use(institutionsRouter);
router.use(dashboardRouter);

export default router;
