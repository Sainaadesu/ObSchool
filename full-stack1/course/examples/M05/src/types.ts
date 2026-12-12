export type Task = Readonly<{ id: number; title: string; done: boolean }>;
export const sampleTasks: readonly Task[] = [
  { id: 1, title: 'HTML давтах', done: false },
  { id: 2, title: 'Git тэмдэглэл унших', done: true },
];
