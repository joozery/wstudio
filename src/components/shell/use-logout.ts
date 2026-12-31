import { useToast } from "@/components/ui/toast";
import { errorMessage, reloadTo, request } from "@/lib/api";

export function useLogout() {
  const showToast = useToast();
  return async () => {
    try {
      await request("POST", "/auth/logout", {});
      reloadTo("/login");
    } catch (err) {
      showToast(errorMessage(err));
    }
  };
}
