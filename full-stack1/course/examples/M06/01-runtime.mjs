import { readFile } from "node:fs/promises";
console.log("Node:", process.version);
console.log("DOM:", typeof document);
console.log("start");
const textPromise = readFile(new URL("./fixture.txt", import.meta.url), "utf8");
console.log("read started");
console.log("file:", (await textPromise).trim());
console.log("end");
