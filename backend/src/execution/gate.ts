export function academic() {
  return (
    process.env.ACADEMIC_EXECUTION === 'synthetic-only' &&
    process.env.NODE_ENV === 'test' &&
    process.env.CV_DISPOSABLE === 'yes'
  );
}
