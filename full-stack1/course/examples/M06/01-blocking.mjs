// Controlled local observation, not a throughput benchmark.
import { performance } from "node:perf_hooks";
const started = performance.now();
setTimeout(() => console.log("timer after ms:", Math.round(performance.now() - started)), 0);
const until = performance.now() + 40;
while (performance.now() < until) {
  // Intentional brief CPU work to delay JavaScript callbacks.
}
console.log("loop finished first");
