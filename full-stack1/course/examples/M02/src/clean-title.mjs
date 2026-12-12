// M02-07 GREEN/refactor stage; the RED stage is in red/.
export function cleanTitle(value) {
  if (typeof value !== "string") {
    throw new TypeError("Нэр нь текст байна.");
  }
  const title = value.trim();
  if (title === "") {
    throw new RangeError("Нэр хоосон байна.");
  }
  return title;
}
