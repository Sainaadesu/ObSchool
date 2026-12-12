import { parseTask } from "./src/task-input.mjs";
function showImport(text) {
  try {
    const task = parseTask(text);
    console.log("imported:", task.id, task.title, task.done);
  } catch (error) {
    console.log("rejected:", error.name);
  }
}
showImport('{"id":11,"title":" Ном унших ","done":false}');
showImport('{"id":11,"title":"Ном унших","done":"false"}');
showImport("{broken");
