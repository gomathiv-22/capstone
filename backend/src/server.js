import app from "./app.js";
import env from "./config/env.js";
import { connectDB } from "./config/db.js";
import { closeRedis } from "./config/redis.js";

let server;
async function start() {
  await connectDB();
  server = app.listen(env.PORT, () => console.log(`API listening on ${env.PORT}`));
}
async function shutdown(signal) {
  console.log(`${signal} received; shutting down`);
  if (server) await new Promise(resolve => server.close(resolve));
  await closeRedis();
  process.exit(0);
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
start().catch(error => { console.error("Startup failed:", error); process.exit(1); });
