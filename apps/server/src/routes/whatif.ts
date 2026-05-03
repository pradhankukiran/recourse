import { Router } from "express";
import { z } from "zod";

const branchSchema = z.object({
  hypothetical: z.string().min(1),
});

export const whatifRouter = Router();

whatifRouter.post("/:id/branches", async (req, res) => {
  const parsed = branchSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues });
  }
  res.status(501).json({ error: "Not implemented yet" });
});
