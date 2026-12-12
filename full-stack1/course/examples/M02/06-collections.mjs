import {
  uniqueByScan,
  uniqueBySet,
  indexLastTask,
  openTasks,
  titles,
  TitleLabeler,
} from "./src/collections.mjs";
const ids = [11, 22, 11, 33];
console.log("scan:", uniqueByScan(ids));
console.log("set:", uniqueBySet(ids));
console.log("distinct comparisons:", uniqueByScan([11, 22, 33, 44]).comparisons);
const tasks = [
  { id: 11, title: "Ном унших", done: false },
  { id: 22, title: "Код бичих", done: true },
];
const byId = indexLastTask(tasks);
console.log("lookup:", byId.get(11).title, byId.has(99));
console.log("object uniqueness:", new Set([{ id: 11 }, { id: 11 }]).size);
console.log("composition:", titles(openTasks(tasks)));
const labeler = new TitleLabeler("Сурах");
console.log("class:", labeler.format(tasks[0]));
