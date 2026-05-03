import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import type { DocumentTimeline, TimelineBranch } from "@recourse/shared";
import { extractTimeline } from "../services/extraction.js";
import { newId, saveTimeline } from "../services/store.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

const UPLOADS_DIR = resolve(process.env.UPLOADS_DIR ?? "uploads");

export const uploadRouter = Router();

uploadRouter.post(
  "/",
  upload.single("document"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        return res
          .status(400)
          .json({ error: "No file uploaded under field 'document'" });
      }

      await mkdir(UPLOADS_DIR, { recursive: true });
      const documentId = newId();
      const ext = req.file.originalname.toLowerCase().endsWith(".pdf")
        ? ".pdf"
        : "";
      const filepath = join(UPLOADS_DIR, `${documentId}${ext}`);
      await writeFile(filepath, req.file.buffer);

      const extracted = await extractTimeline(filepath);

      const branchId = newId();
      const now = new Date().toISOString();
      const mainBranch: TimelineBranch = {
        id: branchId,
        parentId: null,
        kind: "main",
        hypothetical: null,
        events: extracted.events,
        risks: extracted.risks,
        summary: extracted.summary,
        createdAt: now,
      };

      const timeline: DocumentTimeline = {
        id: newId(),
        documentName: req.file.originalname,
        uploadedAt: now,
        rootBranchId: branchId,
        branches: [mainBranch],
      };

      saveTimeline(timeline);
      res.json(timeline);
    } catch (err) {
      next(err);
    }
  },
);
