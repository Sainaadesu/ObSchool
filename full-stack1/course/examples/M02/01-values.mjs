const rawMinutes = "25";
const minutes = Number(rawMinutes);
console.log("types:", typeof rawMinutes, typeof minutes);
console.log("addition:", rawMinutes + 5, minutes + 5);
console.log("equality:", rawMinutes === minutes, Number(rawMinutes) === minutes);
console.log("empty:", Number(""), Number(" "));
console.log("invalid:", Number.isNaN(Number("25min")));
console.log("truthiness:", Boolean("false"), Boolean(""), Boolean(0));
const missing = undefined;
const deliberatelyEmpty = null;
console.log("missing:", missing === undefined, deliberatelyEmpty === null);
const rawCandidate = " 0 ";
const candidate = Number(rawCandidate);
const accepted =
  rawCandidate.trim() !== "" && Number.isInteger(candidate) && candidate >= 0;
console.log("accepted zero:", accepted);
