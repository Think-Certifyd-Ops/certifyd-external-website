function csvCell(value: string | number) {
  const text = String(value);
  const safe = typeof value === "string" && (/^[\t\r\n]/.test(text) || /^\s*[=+@-]/.test(text)) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function downloadFile(name: string, body: string, type: string) {
  const href = URL.createObjectURL(new Blob([body], { type }));
  const link = document.createElement("a");
  link.href = href;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 30_000);
}

export function downloadCsv(name: string, rows: (string | number)[][]) {
  downloadFile(name, "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n"), "text/csv;charset=utf-8");
}
