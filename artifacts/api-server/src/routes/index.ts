import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import botRouter from "./bot.js";
import commandsRouter from "./commands.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(botRouter);
router.use(commandsRouter);

export default router;
