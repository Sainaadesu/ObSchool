type Pagination = Readonly<{ offset: number; limit: number }>;

export function searchQuery(params: URLSearchParams, draft: string): URLSearchParams {
  const next = new URLSearchParams(params);
  next.set('q', draft.trim());
  next.set('offset', '0');
  return next;
}

export function pageQuery(params: URLSearchParams, page: Pagination, direction: -1 | 1): URLSearchParams {
  const next = new URLSearchParams(params);
  next.set('offset', String(Math.max(0, page.offset + direction * page.limit)));
  next.set('limit', String(page.limit));
  return next;
}
