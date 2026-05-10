import type { ReactNode } from "react";

type ConfirmPopoverProps = {
  children: ReactNode;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmPopover({
  children,
  message,
  onCancel,
  onConfirm,
}: ConfirmPopoverProps) {
  return (
    <div className="confirm-popover">
      {children}
      <div className="confirm-popover__panel" role="dialog" aria-label="Xác nhận xóa">
        <p>{message}</p>
        <div className="confirm-popover__actions">
          <button type="button" className="button button--ghost" onClick={onCancel}>
            Hủy
          </button>
          <button type="button" className="button button--danger" onClick={onConfirm}>
            Xóa
          </button>
        </div>
      </div>
    </div>
  );
}
