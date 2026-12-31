import { errorMessage } from "@/lib/api";
import { useToast } from "./toast";

/** Returns a function that runs a save; on failure it shows a toast and returns false. */
export function useAttempt() {
  const showToast = useToast();
  return async (action: () => Promise<unknown>) => {
    try {
      await action();
      return true;
    } catch (err) {
      showToast(errorMessage(err));
      return false;
    }
  };
}
