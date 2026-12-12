import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, expect, test, vi } from 'vitest';
import { PropsLab } from '../src/PropsLab';
import { SnapshotLab } from '../src/SnapshotLab';
import { EditLab, FormLab } from '../src/FormLab';
import { SharedLab, taskReducer } from '../src/SharedLab';
import { TaskResult, loadTasks, useTasks } from '../src/FetchLab';
import { RoutingList, TaskDetail } from '../src/RoutingLab';
import { sampleTasks } from '../src/types';

afterEach(() => vi.unstubAllGlobals());

test('props, snapshot and immutable event update', async () => {
  const user = userEvent.setup();
  const props = render(<PropsLab />);
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  props.unmount();
  render(<SnapshotLab />);
  await user.click(screen.getByRole('button', { name: '+3' }));
  expect(screen.getByRole('status')).toHaveTextContent('Тоолуур: 3');
  await user.click(screen.getByRole('button', { name: 'Төлөв солих' }));
  expect(screen.getByText('HTML давтах: Дууссан')).toBeInTheDocument();
  expect(sampleTasks[0].done).toBe(false);
});

test('form adds stable items and derives counter, empty state is explicit', async () => {
  const user = userEvent.setup();
  render(<FormLab initialTasks={[]} />);
  expect(screen.getByText('Одоогоор ажил алга.')).toBeInTheDocument();
  await user.type(screen.getByRole('textbox'), 'CSS давтах');
  await user.click(screen.getByRole('button', { name: 'Нэмэх' }));
  expect(screen.getByRole('status')).toHaveTextContent('Дуусаагүй: 1');
  await user.click(screen.getByRole('checkbox', { name: 'CSS давтах' }));
  expect(screen.getByRole('status')).toHaveTextContent('Дуусаагүй: 0');
});

test('edit reuses form and keeps the current input', async () => {
  const user = userEvent.setup();
  render(<EditLab />);
  await user.clear(screen.getByRole('textbox'));
  await user.type(screen.getByRole('textbox'), '  CSS  ');
  await user.click(screen.getByRole('button', { name: 'Хадгалах' }));
  expect(screen.getByRole('status')).toHaveTextContent('Одоогийн нэр: CSS');
  expect(screen.getByRole('textbox')).toHaveValue('CSS');
});

test('shared children read one owner and reducer preserves old data', async () => {
  const user = userEvent.setup();
  const before = Object.freeze([{ id: 1, title: 'HTML', done: false }]);
  const after = taskReducer(before, { type: 'toggled', id: 1 });
  expect(before[0].done).toBe(false);
  expect(after[0].done).toBe(true);
  render(<SharedLab />);
  await user.click(screen.getByRole('checkbox', { name: 'HTML давтах' }));
  expect(screen.getByRole('status')).toHaveTextContent('Дууссан: 2 / 2');
  await user.click(screen.getByRole('button', { name: 'Эхлэх төлөв' }));
  expect(screen.getByRole('status')).toHaveTextContent('Дууссан: 1 / 2');
});

test('result distinguishes loading, empty and error', () => {
  const result = render(<TaskResult state={{ url: '/x', status: 'loading' }} />);
  expect(screen.getByRole('status')).toHaveTextContent('Уншиж байна');
  result.rerender(<TaskResult state={{ url: '/x', status: 'success', tasks: [] }} />);
  expect(screen.getByText('Одоогоор ажил алга.')).toBeInTheDocument();
  result.rerender(<TaskResult state={{ url: '/x', status: 'error', message: 'HTTP 500' }} />);
  expect(screen.getByRole('alert')).toHaveTextContent('HTTP 500');
});

test('loader checks status, runtime shape and duplicate IDs', async () => {
  const signal = new AbortController().signal;
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockResolvedValueOnce(new Response('{}', { status: 500 }));
  await expect(loadTasks('/x', signal)).rejects.toThrow('HTTP 500');
  fetchMock.mockResolvedValueOnce(new Response('[{"id":"bad"}]'));
  await expect(loadTasks('/x', signal)).rejects.toThrow('хэлбэр');
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify([sampleTasks[0], sampleTasks[0]])));
  await expect(loadTasks('/x', signal)).rejects.toThrow('давхардсан');
});

function Probe({ url }: { url: string }) { return <TaskResult state={useTasks(url)} />; }

test('late old response is ignored even if a mocked transport ignores abort', async () => {
  let finishOld: ((response: Response) => void) | undefined;
  const fetchMock = vi.fn().mockImplementationOnce(() => new Promise<Response>((done) => { finishOld = done; }))
    .mockResolvedValueOnce(new Response(JSON.stringify([{ id: 2, title: 'Шинэ хариу', done: false }])));
  vi.stubGlobal('fetch', fetchMock);
  const probe = render(<Probe url="/old" />);
  probe.rerender(<Probe url="/new" />);
  await screen.findByText('Шинэ хариу');
  await act(async () => finishOld?.(new Response(JSON.stringify([{ id: 1, title: 'Хуучин хариу', done: false }]))));
  expect(screen.queryByText('Хуучин хариу')).not.toBeInTheDocument();
  expect(screen.getByText('Шинэ хариу')).toBeInTheDocument();
  expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
  probe.unmount();
  expect(fetchMock.mock.calls[1][1].signal.aborted).toBe(true);
});

test('fetch rejection renders an error instead of empty success', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Offline demo')));
  render(<Probe url="/error" />);
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Offline demo'));
});

test('URL query filters, detail matches id and missing id is explicit', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter initialEntries={['/tasks?show=open']}><Routes>
    <Route path="/tasks" element={<RoutingList />} /><Route path="/tasks/:taskId" element={<TaskDetail />} />
  </Routes></MemoryRouter>);
  expect(screen.queryByRole('link', { name: 'Git тэмдэглэл унших' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: 'HTML давтах' }));
  expect(screen.getByRole('heading', { name: 'HTML давтах' })).toBeInTheDocument();
});

test('unknown item is not rendered as an existing item', () => {
  render(<MemoryRouter initialEntries={['/tasks/999']}><Routes><Route path="/tasks/:taskId" element={<TaskDetail />} /></Routes></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'Ажил олдсонгүй' })).toBeInTheDocument();
});
