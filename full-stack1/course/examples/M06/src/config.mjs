export function readPort(raw, defaultPort) {
  if (raw === undefined) return defaultPort;
  if (!/^\d+$/.test(raw)) throw new Error("PORT нь бүхэл тоон текст байна.");
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error("PORT нь 0–65535 байна.");
  }
  return port;
}
