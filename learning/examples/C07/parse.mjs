export function parseBooks(value) {
  if (!Array.isArray(value)) throw new Error('Буруу жагсаалт');
  return value.map((row) => {
    if (row === null || typeof row !== 'object' ||
        typeof row.title !== 'string' || row.title.trim().length === 0) {
      throw new Error('Буруу ном');
    }
    return { title: row.title.trim() };
  });
}
