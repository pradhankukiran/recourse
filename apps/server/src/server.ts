import cors from "cors";
import express, {
  type ErrorRequestHandler,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { AgentError } from "./services/agent.js";
import { uploadRouter } from "./routes/upload.js";
import { timelineRouter } from "./routes/timeline.js";
import { whatifRouter } from "./routes/whatif.js";

const localhostOrigin = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const jsonErrorHandler: ErrorRequestHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  console.error("[recourse]", err);
  if (err instanceof AgentError) {
    return res.status(502).json({ error: err.message, kind: "agent_error" });
  }
  if (err instanceof Error) {
    return res.status(500).json({ error: err.message });
  }
  return res.status(500).json({ error: "Unknown server error" });
};

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || localhostOrigin.test(origin)) {
          cb(null, true);
        } else {
          cb(new Error(`CORS: origin ${origin} not allowed`));
        }
      },
    }),
  );

  app.use(express.json({ limit: "20mb" }));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "recourse-server" });
  });

  app.use("/api/documents", uploadRouter);
  app.use("/api/timelines", timelineRouter);
  app.use("/api/timelines", whatifRouter);

  app.use(jsonErrorHandler);

  return app;
}

export function startServer(port: number) {
  const app = createApp();
  return new Promise<void>((resolve) => {
    app.listen(port, () => resolve());
  });
}
