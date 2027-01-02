export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export const downloadJson = (name: string, data: unknown) =>
  downloadFile(name, JSON.stringify(data, null, 2), "application/json");

/** A heading and the value below it for each row. */
export type CsvColumn<T> = [header: string, value: (row: T) => string | number];

function csvCell(value: string | number) {
  // Excel would run text that starts like a formula, so mark it as plain text.
  const text = typeof value === "string" && /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${String(text).replaceAll('"', '""')}"`;
}

export function downloadCsv<T>(name: string, columns: CsvColumn<T>[], rows: T[]) {
  const lines = [
    columns.map(([header]) => header),
    ...rows.map((row) => columns.map(([, value]) => value(row))),
  ];
  // The mark at the start makes Excel read the file as UTF-8.
  const csv = `\uFEFF${lines.map((line) => line.map(csvCell).join(",")).join("\n")}`;
  downloadFile(name, csv, "text/csv;charset=utf-8;");
}

/** Reads a backup file and checks that it has the given lists. */
export function parseBackup<T>(json: string, lists: (keyof T)[], wrongFileMessage: string) {
  let parsed: Partial<T> | null;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error("ไม่สามารถอ่านไฟล์ JSON ได้");
  }
  if (!parsed || !lists.every((name) => Array.isArray(parsed[name]))) {
    throw new Error(wrongFileMessage);
  }
  return parsed;
}
