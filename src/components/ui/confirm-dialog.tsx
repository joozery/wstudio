import { AlertDialog } from "radix-ui";
import { useReturnFocus } from "./use-return-focus";

export interface ConfirmRequest {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

interface ConfirmDialogProps {
  request: ConfirmRequest | null;
  onClose: () => void;
  /** Extra class for the dialog, such as a color palette. */
  className?: string;
}

export function ConfirmDialog({ request, onClose, className = "" }: ConfirmDialogProps) {
  const returnFocus = useReturnFocus();
  return (
    <AlertDialog.Root open={request !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay
          className={`fixed inset-0 z-[60] flex items-center justify-center bg-espresso/50 p-4 no-print ${className}`.trimEnd()}
        >
          <AlertDialog.Content
            {...returnFocus}
            className="bg-white rounded-2xl border border-sand shadow-2xl w-full max-w-sm p-5 space-y-4"
          >
            <div>
              <AlertDialog.Title className="text-base font-semibold text-espresso">
                {request?.title}
              </AlertDialog.Title>
              <AlertDialog.Description className="text-xs sm:text-sm text-taupe mt-1.5">
                {request?.message}
              </AlertDialog.Description>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <AlertDialog.Cancel
                onClick={request?.onCancel}
                className="px-4 py-2 rounded-xl border border-sand text-xs sm:text-sm font-medium text-taupe hover:bg-cream"
              >
                ยกเลิก
              </AlertDialog.Cancel>
              <AlertDialog.Action
                onClick={request?.onConfirm}
                className="px-4 py-2 rounded-xl bg-terracotta hover:bg-terracotta/90 text-white text-xs sm:text-sm font-medium"
              >
                ยืนยัน
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Overlay>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
