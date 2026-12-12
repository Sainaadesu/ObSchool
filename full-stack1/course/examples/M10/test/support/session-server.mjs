import { createFixture } from "./fixture.mjs";
const fixture = await createFixture({ port: 4196, ui: true });
console.log(`M10 test-only transport fixture: ${fixture.base}`);
let closing = false;
async function stop() {
  if (closing) return;
  closing = true;
  await fixture.close();
}
process.once("SIGINT", () => void stop());
process.once("SIGTERM", () => void stop());
