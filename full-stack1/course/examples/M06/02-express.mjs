// A GET-only comparison with raw-server.mjs; protected API slice is src/app.mjs.
import express from "express";
import { readPort } from "./src/config.mjs";
const app = express();
const tasks = [{ id: 11, title: "Ном унших", done: false }];
app.disable("x-powered-by");
app.get("/api/tasks", (_request, response) => {
  response.json({
    success: true, data: tasks, error: null,
    pagination: { offset: 0, limit: 20, total: 1 },
  });
});
app.use((_request, response) => {
  response.status(404).json({
    success: false, data: null,
    error: { code: "NOT_FOUND", message: "Олдсонгүй." }, pagination: null,
  });
});
const server = app.listen(readPort(process.env.PORT, 4184), "127.0.0.1", () => {
  console.log(`M06 Express basics: http://127.0.0.1:${server.address().port}/api/tasks`);
});
server.on("error", (error) => {
  console.error("Сервер эхэлсэнгүй:", error.code);
  process.exitCode = 1;
});
