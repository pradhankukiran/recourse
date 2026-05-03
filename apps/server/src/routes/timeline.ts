import { Router } from "express";
import { getTimeline } from "../services/store.js";

export const timelineRouter = Router();

timelineRouter.get("/:id", (req, res) => {
  const timeline = getTimeline(req.params.id);
  if (!timeline) {
    return res.status(404).json({ error: "Timeline not found" });
  }
  res.json(timeline);
});
