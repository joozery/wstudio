"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Toast } from "radix-ui";

const ToastContext = createContext<(message: string) => void>(() => {});

/** Returns a function that shows a short message in the corner of the screen. */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; message: string }[]>([]);
  const showToast = useCallback(
    (message: string) =>
      setToasts((list) => [...list, { id: (list.at(-1)?.id ?? 0) + 1, message }]),
    [],
  );

  return (
    <ToastContext value={showToast}>
      <Toast.Provider duration={2800} label="การแจ้งเตือน">
        {children}
        {toasts.map((toast) => (
          <Toast.Root
            key={toast.id}
            onOpenChange={(open) => {
              // Let the exit animation finish before dropping the toast.
              if (!open) {
                setTimeout(() => setToasts((list) => list.filter((t) => t.id !== toast.id)), 260);
              }
            }}
            className="toast pointer-events-auto bg-espresso text-white text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-lg border border-champagne/40 flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-champagne shrink-0" />
            <Toast.Description asChild>
              <span>{toast.message}</span>
            </Toast.Description>
          </Toast.Root>
        ))}
        <Toast.Viewport className="fixed lg:bottom-5 lg:right-5 max-lg:inset-x-4 max-lg:top-[calc(0.75rem+env(safe-area-inset-top))] max-lg:flex max-lg:flex-col max-lg:items-center z-[70] space-y-2 pointer-events-none no-print" />
      </Toast.Provider>
    </ToastContext>
  );
}
