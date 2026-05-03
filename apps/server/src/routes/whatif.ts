import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { z } from "zod";
import type { TimelineBranch } from "@recourse/shared";
import { buildWhatIfBranch } from "../services/extraction.js";
import { addBranch, getTimeline, newId } from "../services/store.js";

const branchSchema = z.object({
  hypothetical: z.string().min(1),
  parentBranchId: z.string().optional(),
});

export const whatifRouter = Router();

whatifRouter.post(
  "/:id/branches",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = branchSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues });
      }

      const timeline = getTimeline(req.params.id);
      if (!timeline) {
        return res.status(404).json({ error: "Timeline not found" });
      }

      const parentBranchId =
        parsed.data.parentBranchId ?? timeline.rootBranchId;
      const parentBranch = timeline.branches.find(
        (b) => b.id === parentBranchId,
      );
      if (!parentBranch) {
        return res.status(404).json({ error: "Parent branch not found" });
      }

      const result = await buildWhatIfBranch(
        parentBranch,
        parsed.data.hypothetical,
      );

      const branch: TimelineBranch = {
        id: newId(),
        parentId: parentBranch.id,
        kind: "what-if",
        hypothetical: parsed.data.hypothetical,
        events: result.events,
        risks: result.risks,
        summary: result.summary,
        createdAt: new Date().toISOString(),
      };

      addBranch(timeline.id, branch);
      res.json(branch);
    } catch (err) {
      next(err);
    }
  },
);
