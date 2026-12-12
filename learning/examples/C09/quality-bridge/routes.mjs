/** @typedef {{kind:'invalid'} | {kind:'list',q:string} | {kind:'detail',id:number,q:string}} Route */
/** @param {string} address @returns {Route} */
export function parseRoute(address) {
  let url;
  try { url = new URL(address); } catch { return { kind: 'invalid' }; }
  const params = url.searchParams;
  if ([...params.keys()].some(key => !['item', 'q'].includes(key)) ||
      params.getAll('item').length > 1 || params.getAll('q').length > 1) return { kind: 'invalid' };
  const q = params.get('q') ?? '';
  if (q.length > 40) return { kind: 'invalid' };
  const value = params.get('item');
  if (value === null) return { kind: 'list', q };
  if (!/^[1-9]\d{0,5}$/.test(value)) return { kind: 'invalid' };
  return { kind: 'detail', id: Number(value), q };
}

/** @param {Exclude<Route,{kind:'invalid'}>} route */
export function routeUrl(route) {
  const params = new URLSearchParams();
  if (route.kind === 'detail') params.set('item', String(route.id));
  if (route.q) params.set('q', route.q);
  return `?${params.toString()}`;
}

export const newSession = (state, user) => ({ user, epoch: state.epoch + 1, request: 0, phase: 'idle', data: null });
export const beginLoad = state => ({ ...state, request: state.request + 1, phase: 'loading', data: null });
export const finishLoad = (state, epoch, request, data) =>
  state.epoch === epoch && state.request === request ? { ...state, phase: 'ready', data } : state;
