export function parseTask(text) {
  const candidate = JSON.parse(text);
  if (
    candidate === null ||
    typeof candidate !== "object" ||
    Array.isArray(candidate)
  ) {
    throw new TypeError("Ажил нь объект байна.");
  }
  if (!Number.isSafeInteger(candidate.id) || candidate.id <= 0) {
    throw new TypeError("id нь эерэг бүхэл тоо байна.");
  }
  if (typeof candidate.title !== "string" || candidate.title.trim() === "") {
    throw new TypeError("Нэр нь хоосон биш текст байна.");
  }
  if (typeof candidate.done !== "boolean") {
    throw new TypeError("done нь true эсвэл false байна.");
  }
  return {
    id: candidate.id,
    title: candidate.title.trim(),
    done: candidate.done,
  };
}
