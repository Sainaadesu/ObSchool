import { act, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

const mountedRoots = vi.hoisted(() => [] as { unmount(): void }[]);
vi.mock('react-dom/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-dom/client')>();
  return {
    ...actual,
    createRoot: (...args: Parameters<typeof actual.createRoot>) => {
      const root = actual.createRoot(...args);
      mountedRoots.push(root);
      return root;
    },
  };
});

test('the browser entry mounts the accessible application in the root element', async () => {
  const container = document.createElement('div');
  container.id = 'root';
  document.body.append(container);
  window.history.replaceState(null, '', '/');
  try {
    await act(async () => { await import('../src/main'); });
    expect(screen.getByRole('heading', { name: 'Унших жижиг жишээ' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Үндсэн' })).toBeInTheDocument();
    expect(screen.getByLabelText('Номын нэр')).toBeInTheDocument();
  } finally {
    await act(async () => mountedRoots.forEach((root) => root.unmount()));
    container.remove();
  }
});
