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
