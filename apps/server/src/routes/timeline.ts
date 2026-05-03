import { Router } from "express";

export const timelineRouter = Router();

timelineRouter.get("/:id", async (_req, res) => {
  res.status(501).json({ error: "Not implemented yet" });
});
