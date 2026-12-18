export function csvLine(cells: (string | number)[]) {
  return cells
    .map((cell) => {
      if (typeof cell === 'number') return String(cell);
      // Quoting alone does not stop spreadsheet formula evaluation.
      const text =
        /^[\p{White_Space}\p{Cc}\p{Cf}]*[=+@＝＋－＠-]/u.test(cell) ||
        /^[\r\n\t]/.test(cell)
          ? "'" + cell
          : cell;
      return '"' + text.replaceAll('"', '""') + '"';
    })
    .join(',');
}
