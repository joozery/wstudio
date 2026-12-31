/** Loads a page from scratch, so nothing from the previous session stays in memory. */
export function reloadTo(path: "/" | "/login") {
  window.location.assign(path);
}

/** Calls the app's API. Throws an Error with a Thai message that can be shown as is. */
export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
  }
  if (!res.ok) {
    const { error, code } = await res.json().catch(() => ({}));
    if (code === "login_required") reloadTo("/login");
    throw new Error(error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่");
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : "เกิดข้อผิดพลาด กรุณาลองใหม่";
