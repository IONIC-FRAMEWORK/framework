/**
 * Microtask scheduler — coalesces nested signal storms that escape `batch()`.
 * Used by runtime for optional deferred DOM work.
 */

const queue = new Set<() => void>();
let scheduled = false;

function flush(): void {
  scheduled = false;
  const tasks = [...queue];
  queue.clear();
  for (let i = 0; i < tasks.length; i++) tasks[i]!();
}

export function schedule(task: () => void): void {
  queue.add(task);
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(flush);
}

export function scheduleClear(): void {
  queue.clear();
  scheduled = false;
}
