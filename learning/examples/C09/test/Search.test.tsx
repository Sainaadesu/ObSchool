import { act, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Search } from '../src/Search';
test('loading becomes success then empty', async () => {
  const loader = async (query: string) => query ? ['Олдсон ном'] : [];
  const { rerender } = render(<Search query="a" load={loader} />);
  expect(screen.getByRole('status')).toHaveTextContent('Татаж байна');
  expect(await screen.findByText('Олдсон ном')).toBeInTheDocument();
  rerender(<Search query="" load={loader} />);
  expect(await screen.findByText('Ном алга')).toBeInTheDocument();
});
test('failed request is visible', async () => {
  const loader = async () => { throw new Error('offline'); };
  render(<Search query="a" load={loader} />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Татаж чадсангүй');
});
test('late old result cannot replace new result', async () => {
  let finishOld!: (value: string[]) => void;
  const loader = (query: string) => query === 'old'
    ? new Promise<string[]>((resolve) => { finishOld = resolve; })
    : Promise.resolve(['Шинэ ном']);
  const { rerender, unmount } = render(<Search query="old" load={loader} />);
  rerender(<Search query="new" load={loader} />);
  expect(await screen.findByText('Шинэ ном')).toBeInTheDocument();
  await act(async () => finishOld(['Хуучин ном']));
  expect(screen.queryByText('Хуучин ном')).not.toBeInTheDocument();
  unmount();
});
