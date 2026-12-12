import { describeLoad, firstOrNull, parseTask, renameTask, type Task } from './core.js';

const task: Task = { id: 1, title: 'HTML', done: false };
console.log(renameTask(task, 'CSS').title);
console.log(task.title);
console.log(describeLoad({ status: 'success', tasks: [task] }));
console.log(parseTask({ id: '1', title: 'SQL', done: false }).success);
console.log(parseTask({ id: 1, title: '  SQL  ', done: false }).success);
console.log(firstOrNull<number>([]));
