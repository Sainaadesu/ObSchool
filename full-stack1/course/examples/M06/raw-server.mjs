import { createServer } from "node:http";
import { readPort } from "./src/config.mjs";
const tasks = [{ id: 11, title: "Ном унших", done: false }];
const server = createServer({ requestTimeout: 15_000, headersTimeout: 10_000 }, (request, response) => {
  let url;
  try { url = new URL(request.url, "http://127.0.0.1"); }
  catch {
    response.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ success: false, data: null,
      error: { code: "INVALID_URL", message: "Хаяг буруу." }, pagination: null }));
    return;
  }
  request.on("error", () => response.destroy());
  const found = request.method === "GET" && url.pathname === "/api/tasks";
  response.writeHead(found ? 200 : 404, {
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(found ? {
    success: true, data: tasks, error: null,
    pagination: { offset: 0, limit: 20, total: 1 },
  } : {
    success: false, data: null,
    error: { code: "NOT_FOUND", message: "Олдсонгүй." }, pagination: null,
  }));
});
server.on("error", (error) => {
  console.error("Raw сервер эхэлсэнгүй:", error.code);
  process.exitCode = 1;
});
server.listen(readPort(process.env.PORT, 4185), "127.0.0.1", () => {
  console.log(`M06 raw: http://127.0.0.1:${server.address().port}/api/tasks`);
});
