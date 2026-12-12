import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { ReadingForm } from '../src/ReadingForm';
test('adds trimmed title and keeps accessible form', async () => {
  const user = userEvent.setup();
  render(<ReadingForm heading="Өнөөдрийн ном" />);
  const input = screen.getByRole('textbox', { name: 'Номын нэр' });
  await user.type(input, ' Ном ');
  await user.click(screen.getByRole('button', { name: 'Нэмэх' }));
  expect(screen.getByText('Ном')).toBeInTheDocument();
  expect(input).toHaveValue('');
});
test('rejects whitespace and preserves empty state', async () => {
  const user = userEvent.setup();
  render(<ReadingForm heading="Өнөөдрийн ном" />);
  await user.type(screen.getByLabelText('Номын нэр'), '   ');
  await user.click(screen.getByRole('button', { name: 'Нэмэх' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Нэр оруулна уу');
  expect(screen.getByText('Ном алга')).toBeInTheDocument();
});
