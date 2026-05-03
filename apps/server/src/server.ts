import express from "express";
import { uploadRouter } from "./routes/upload.js";
import { timelineRouter } from "./routes/timeline.js";
import { whatifRouter } from "./routes/whatif.js";

export function createApp() {
  const app = express();

  app.use(express.json({ limit: "20mb" }));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "recourse-server" });
  });

  app.use("/api/documents", uploadRouter);
  app.use("/api/timelines", timelineRouter);
  app.use("/api/timelines", whatifRouter);

  return app;
}

export function startServer(port: number) {
  const app = createApp();
  return new Promise<void>((resolve) => {
    app.listen(port, () => resolve());
  });
}
