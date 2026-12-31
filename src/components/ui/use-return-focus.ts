import { useRef } from "react";

/**
 * Handlers that put focus back on the element that opened a dialog. Radix only does this for
 * dialogs opened by its own Trigger.
 */
export function useReturnFocus() {
  const opener = useRef<Element | null>(null);
  return {
    onOpenAutoFocus: () => {
      opener.current = document.activeElement;
    },
    onCloseAutoFocus: (e: Event) => {
      e.preventDefault();
      if (opener.current instanceof HTMLElement) opener.current.focus();
    },
  };
}
