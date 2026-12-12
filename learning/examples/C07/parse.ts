export type Book = { title: string };
export function parseBook(value: unknown): Book {
  if (value === null || typeof value !== 'object' ||
      !('title' in value) || typeof value.title !== 'string' || !value.title.trim()) {
    throw new Error('Буруу ном');
  }
  return { title: value.title.trim() };
}
console.log(parseBook({ title: ' Ном ' }));
