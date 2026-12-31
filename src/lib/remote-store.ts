import { request } from "./api";

export type LoadStatus = "loading" | "ready" | "error";

/**
 * Keeps one page's data in the browser and in step with the database.
 * `prepare` can adjust what the server sent before it is shown.
 */
export function createRemoteStore<D extends object>(
  path: string,
  empty: D,
  prepare: (data: D) => D = (data) => data,
) {
  type State = D & { status: LoadStatus };

  const initialState: State = { ...empty, status: "loading" };
  let state = initialState;
  let writes = 0;
  let pendingWrites = 0;
  const listeners = new Set<() => void>();

  function update(patch: Partial<State> | ((current: State) => Partial<State>)) {
    state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
    listeners.forEach((notify) => notify());
  }

  /** Sends a change to the server. */
  async function write<T>(method: string, writePath: string, body?: unknown) {
    writes++;
    pendingWrites++;
    try {
      return await request<T>(method, writePath, body);
    } finally {
      pendingWrites--;
    }
  }

  async function refresh(): Promise<void> {
    const before = writes;
    try {
      const data = await request<D>("GET", path);
      // A save overlapped this read, so the answer may predate it: read again.
      if (writes !== before || pendingWrites > 0) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        return refresh();
      }
      update({ ...prepare(data), status: "ready" });
    } catch (err) {
      console.error(`Error loading ${path}:`, err);
      // Keep showing data that is already on screen if a background refresh fails.
      if (state.status !== "ready") update({ status: "error" } as Partial<State>);
    }
  }

  function retry() {
    update({ status: "loading" } as Partial<State>);
    return refresh();
  }

  function refreshWhenVisible() {
    if (document.visibilityState === "visible") void refresh();
  }

  function subscribe(listener: () => void) {
    if (listeners.size === 0) {
      void refresh();
      // Pick up teammates' changes when coming back to this tab.
      document.addEventListener("visibilitychange", refreshWhenVisible);
    }
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) {
        document.removeEventListener("visibilitychange", refreshWhenVisible);
      }
    };
  }

  return {
    subscribe,
    getSnapshot: () => state,
    getServerSnapshot: () => initialState,
    retry,
    update,
    write,
  };
}

/** Replaces the item with the same id, or adds it at the end. */
export const upsertById = <T extends { id: string }>(list: T[], item: T) =>
  list.some((other) => other.id === item.id)
    ? list.map((other) => (other.id === item.id ? item : other))
    : [...list, item];

export const removeById = <T extends { id: string }>(list: T[], id: string) =>
  list.filter((item) => item.id !== id);
