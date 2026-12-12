import { act, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
const roots=vi.hoisted(()=>[] as {unmount():void}[]);
vi.mock('react-dom/client',async original=>{
  const actual=await original<typeof import('react-dom/client')>();
  return {...actual,createRoot:(...args:Parameters<typeof actual.createRoot>)=>{
    const root=actual.createRoot(...args);roots.push(root);return root;
  }};
});
test('browser entry mounts the accessible credential form',async()=>{
  const container=document.createElement('div');container.id='root';document.body.append(container);
  try {
    await act(async()=>{await import('../src/main');});
    expect(screen.getByRole('heading',{name:'Миний өнгө'})).toBeInTheDocument();
    expect(screen.getByLabelText('Туршилтын түлхүүр')).toHaveAttribute('type','password');
  } finally {await act(async()=>roots.forEach(root=>root.unmount()));container.remove();}
});
