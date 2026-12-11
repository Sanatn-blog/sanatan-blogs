const cell = (value: string | number) => {
  const text = String(value);
  // A leading =, +, - or @ would run as a formula in Excel.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** Saves a table as a CSV file, from the browser. */
export function downloadCsv(
  name: string,
  headers: string[],
  rows: (string | number)[][],
) {
  const csv = [headers, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
  // Excel needs the byte order mark to read Hindi names.
  const url = URL.createObjectURL(
    new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
