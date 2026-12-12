import { expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskForm } from '../src/TaskForm';

test('spaces are rejected without emitting a saved title', async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(<TaskForm onSave={save} />);
  await user.type(screen.getByRole('textbox', { name: 'Ажлын нэр' }), '   ');
  await user.click(screen.getByRole('button', { name: 'Нэмэх' }));
  expect(save).not.toHaveBeenCalled();
  expect(screen.getByRole('alert')).toHaveTextContent('1–80');
});

test('valid title is trimmed, submitted once and reset', async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(<TaskForm onSave={save} />);
  await user.type(screen.getByRole('textbox', { name: 'Ажлын нэр' }), '  CSS  ');
  await user.click(screen.getByRole('button', { name: 'Нэмэх' }));
  expect(save).toHaveBeenCalledExactlyOnceWith('CSS');
  expect(screen.getByRole('textbox')).toHaveValue('');
});

test('one and eighty ordinary letters are valid while eighty-one is rejected', async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(<TaskForm onSave={save} />);
  for (const length of [1, 80]) {
    await user.type(screen.getByRole('textbox'), 'a'.repeat(length));
    await user.click(screen.getByRole('button', { name: 'Нэмэх' }));
  }
  expect(save).toHaveBeenCalledTimes(2);
  await user.type(screen.getByRole('textbox'), 'a'.repeat(81));
  await user.click(screen.getByRole('button', { name: 'Нэмэх' }));
  expect(save).toHaveBeenCalledTimes(2);
  expect(screen.getByRole('alert')).toHaveTextContent('1–80');
});
