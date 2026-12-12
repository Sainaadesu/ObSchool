import { searchOpen, sortById, summarize } from "./src/selectors.mjs";
const tasks = [
  { id: 22, title: "Код бичих", done: true },
  { id: 11, title: "Ном унших", done: false },
  { id: 33, title: "Ном унших", done: false },
];
console.log("matches:", searchOpen(tasks, " НОМ ").map((task) => task.id));
console.log("first:", tasks.find((task) => task.id === 11).title);
console.log("absent:", tasks.find((task) => task.id === 99));
console.log("summary:", summarize(tasks));
console.log("empty:", summarize([]));
console.log("sorted:", sortById(tasks).map((task) => task.id));
console.log("original:", tasks.map((task) => task.id));
