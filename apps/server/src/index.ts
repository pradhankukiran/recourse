import "dotenv/config";
import open from "open";
import { startServer } from "./server.js";

const PORT = Number(process.env.PORT ?? 3001);
const WEB_URL = process.env.WEB_URL ?? "http://localhost:3000";

await startServer(PORT);
console.log(`Recourse backend listening on http://localhost:${PORT}`);
console.log(`Opening UI at ${WEB_URL}`);

open(WEB_URL).catch(() => {
  console.log(`If your browser didn't open, visit ${WEB_URL} manually.`);
});
