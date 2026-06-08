import { Router } from "express";
import { getClient, getUptime } from "../bot/client.js";
import { getConfig } from "../bot/config.js";

const router = Router();

router.get("/bot/status", (_req, res) => {
  const client = getClient();

  if (!client || !client.isReady()) {
    res.json({
      online: false,
      uptime: 0,
      guildCount: 0,
      username: "GD BOT",
      tag: "GD BOT#0000",
      alwaysOnline: getConfig().alwaysOnline,
    });
    return;
  }

  res.json({
    online: true,
    uptime: getUptime(),
    guildCount: client.guilds.cache.size,
    username: client.user?.username ?? "GD BOT",
    tag: client.user?.tag ?? "GD BOT#0000",
    alwaysOnline: getConfig().alwaysOnline,
  });
});

export default router;
