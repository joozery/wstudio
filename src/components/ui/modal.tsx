import type { ReactNode, RefObject } from "react";
import { Dialog } from "radix-ui";
import { Icon } from "./icons";
import { useReturnFocus } from "./use-return-focus";

const SIZES = {
  md: { overlay: "p-4", panel: "max-w-md max-h-full", title: "text-base" },
  lg: { overlay: "p-4", panel: "max-w-lg max-h-full", title: "text-base sm:text-lg" },
  "2xl": { overlay: "p-3 sm:p-4", panel: "max-w-2xl max-h-[92vh]", title: "text-base sm:text-lg" },
  "4xl": { overlay: "p-3 sm:p-4", panel: "max-w-4xl max-h-[92vh]", title: "text-base sm:text-lg" },
  "6xl": { overlay: "p-3 sm:p-4", panel: "max-w-6xl h-full", title: "text-base sm:text-lg" },
};

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  /** Uses the tones of the bookings and team pages. */
  studio?: boolean;
  size?: keyof typeof SIZES;
  /**
   * Focused on open, except on touch screens, where the keyboard would cover the form.
   * Without it the dialog itself is, so no button shows a focus ring.
   */
  initialFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

/** Dialog with a title bar. On phones it slides up from the bottom edge. */
export function Modal({
  open,
  onClose,
  title,
  description,
  studio = false,
  size = "md",
  initialFocus,
  children,
}: ModalProps) {
  const styles = SIZES[size];
  const returnFocus = useReturnFocus();
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay
          className={`fixed inset-0 z-50 flex items-center max-sm:items-end justify-center text-espresso no-print max-sm:p-0 ${studio ? "studio-palette bg-espresso/50" : "bg-espresso/45"} ${styles.overlay}`}
        >
          <Dialog.Content
            onOpenAutoFocus={(e) => {
              returnFocus.onOpenAutoFocus();
              e.preventDefault();
              const touch = window.matchMedia("(pointer: coarse)").matches;
              ((!touch && initialFocus?.current) || (e.currentTarget as HTMLElement)).focus();
            }}
            onCloseAutoFocus={returnFocus.onCloseAutoFocus}
            onInteractOutside={(e) => e.preventDefault()}
            className={`bg-white rounded-2xl border border-sand shadow-2xl w-full flex flex-col overflow-hidden animate-[slideUpFade_0.22s_ease] focus:outline-none max-sm:max-w-none max-sm:max-h-[92dvh] max-sm:rounded-b-none max-sm:rounded-t-3xl max-sm:border-0 max-sm:pb-[env(safe-area-inset-bottom)] max-sm:animate-[sheetUp_0.28s_cubic-bezier(0.32,0.72,0,1)] ${styles.panel}`}
          >
            <div className="px-5 py-4 bg-ivory border-b border-sand flex items-center justify-between shrink-0">
              <div>
                <Dialog.Title className={`font-semibold text-espresso ${styles.title}`}>
                  {title}
                </Dialog.Title>
                <Dialog.Description className="text-xs text-taupe">{description}</Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="ปิด"
                className="w-8 h-8 max-lg:w-11 max-lg:h-11 max-lg:-my-1.5 max-lg:-mr-2 shrink-0 rounded-xl hover:bg-cream flex items-center justify-center text-taupe hover:text-espresso"
              >
                <Icon name="close" className="w-5 h-5" strokeWidth={2} />
              </Dialog.Close>
            </div>
            {children}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
