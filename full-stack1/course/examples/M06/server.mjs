import { createServer } from "node:http";
import { createApp } from "./src/app.mjs";
import { readPort } from "./src/config.mjs";

const port = readPort(process.env.PORT, 4186);
const server = createServer({ requestTimeout: 15_000, headersTimeout: 10_000 }, createApp());
server.on("error", (error) => {
  console.error("Сервер эхэлсэнгүй:", error.code);
  process.exitCode = 1;
});
server.listen(port, "127.0.0.1", () => {
  console.log(`M06 local demo: http://127.0.0.1:${server.address().port}/api/tasks`);
});
