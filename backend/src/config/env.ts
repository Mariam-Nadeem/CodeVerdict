export function readPort(value = '3000'): number {
  if (!/^[1-9]\d{0,4}$/.test(value) || Number(value) > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535.');
  }
  return Number(value);
}
