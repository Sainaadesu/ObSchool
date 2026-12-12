function statusLabel(done) {
  if (done === true) {
    return "Дууссан";
  }
  return "Хийх";
}

function createLabeler(prefix) {
  return function label(title) {
    return `${prefix}: ${title}`;
  };
}

function visitTitles(titles, callback) {
  for (const title of titles) {
    callback(title);
  }
}

const studyLabel = createLabeler("Сурах");
const homeLabel = createLabeler("Гэр");
console.log(statusLabel(false));
console.log(studyLabel("Ном унших"));
console.log(homeLabel("Хоол хийх"));
console.log("before");
visitTitles(["Ном унших", "Код бичих"], function printTitle(title) {
  console.log(studyLabel(title));
});
console.log("after");
