import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App, loadBooks } from '../src/App';

beforeEach(() => window.history.replaceState(null, '', '/'));
afterEach(() => vi.unstubAllGlobals());

test('the request encodes the query and filters validated server rows', async () => {
  const request = vi.fn().mockResolvedValue(new Response(JSON.stringify(['Ном + нэг', 'Өөр'])));
  vi.stubGlobal('fetch', request);
  expect(await loadBooks('Ном +')).toEqual(['Ном + нэг']);
  expect(request).toHaveBeenCalledWith(`/books.json?q=${encodeURIComponent('Ном +')}`);
});

test('an empty server list is a valid empty result', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]')));
  expect(await loadBooks('')).toEqual([]);
});

test.each([null, [9]])('rejects invalid server data %j before rendering', async (body) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body))));
  await expect(loadBooks('')).rejects.toThrow('Буруу жагсаалт');
});

test('bad HTTP status is an error even with a JSON response', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 503 })));
  await expect(loadBooks('')).rejects.toThrow('HTTP 503');
});

test('a direct search route shows loading then validated data', async () => {
  let finish!: (response: Response) => void;
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((resolve) => { finish = resolve; })));
  window.history.replaceState(null, '', '/#search');
  render(<App />);
  expect(screen.getByRole('status')).toHaveTextContent('Татаж байна');
  await act(async () => finish(new Response('["Сүлжээний үндэс"]')));
  expect(await screen.findByText('Сүлжээний үндэс')).toBeInTheDocument();
});

test('hash navigation connects the form to the real loader and back', async () => {
  const user = userEvent.setup();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('["Python тэмдэглэл"]')));
  render(<App />);
  expect(screen.getByLabelText('Номын нэр')).toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: 'Хайх' }));
  expect(await screen.findByText('Python тэмдэглэл')).toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: 'Нэмэх' }));
  expect(await screen.findByLabelText('Номын нэр')).toBeInTheDocument();
});

test('the API failure reaches the search route as a visible error', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
  window.history.replaceState(null, '', '/#search');
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Татаж чадсангүй');
});
