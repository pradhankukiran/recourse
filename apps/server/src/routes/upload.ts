import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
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

function pdfPath(timelineId: string): string {
  return join(UPLOADS_DIR, `${timelineId}.pdf`);
}

function thumbnailPath(timelineId: string): string {
  return join(UPLOADS_DIR, `${timelineId}.thumb.png`);
}

function renderThumbnail(source: string, target: string): Promise<void> {
  return new Promise((resolveProm, reject) => {
    const outputPrefix = target.replace(/\.png$/, "");
    const proc = spawn("pdftocairo", [
      "-png",
      "-singlefile",
      "-r",
      "96",
      "-f",
      "1",
      "-l",
      "1",
      source,
      outputPrefix,
    ]);
    let stderr = "";
    proc.stderr.on("data", (data) => {
      stderr += String(data);
    });
    proc.on("error", reject);
    proc.on("close", (code) => {
      if (code === 0) resolveProm();
      else reject(new Error(`pdftocairo exited with ${code}: ${stderr}`));
    });
  });
}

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
      const timelineId = newId();
      const filepath = pdfPath(timelineId);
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
        id: timelineId,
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

uploadRouter.get(
  "/:id/thumbnail",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const source = pdfPath(req.params.id);
      if (!existsSync(source)) {
        return res.status(404).json({ error: "Document not found" });
      }
      const target = thumbnailPath(req.params.id);
      if (!existsSync(target)) {
        await renderThumbnail(source, target);
      }
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.type("image/png").sendFile(target);
    } catch (err) {
      next(err);
    }
  },
);
