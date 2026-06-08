import { Router } from "express";
import { getConfig, updateCommand } from "../bot/config.js";

const router = Router();

router.get("/commands", (_req, res) => {
  const config = getConfig();
  res.json(config.commands);
});

router.put("/commands/:name", (req, res) => {
  const { name } = req.params;
  const { response, enabled } = req.body as {
    response?: string;
    enabled?: boolean;
  };

  const updated = updateCommand(name, { response, enabled });
  if (!updated) {
    res.status(404).json({ error: `Command "${name}" not found` });
    return;
  }

  res.json(updated);
});

export default router;
