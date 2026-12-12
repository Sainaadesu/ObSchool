export function delayedTitle(fail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) reject(new Error('Зориудын алдаа'));
      else resolve('DOM давтах');
    }, 300);
  });
}
