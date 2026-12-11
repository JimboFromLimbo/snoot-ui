"use client";
import { type ReactNode, useEffect, useEffectEvent, useRef } from "react";
import { cx } from "./cx.js";

type DialogProps = {
  open: boolean;
  /** Called on Esc, backdrop click (with lightDismiss) or form[method=dialog] submit. */
  onClose: () => void;
  /** Close when the backdrop is clicked. Ignored for `alert`. */
  lightDismiss?: boolean;
  /** An alert dialog: role="alertdialog", narrower; Esc cancels but the backdrop never closes it. */
  alert?: boolean;
  /** Dock to an edge as a sheet that slides in from there. */
  side?: "left" | "right" | "top" | "bottom";
  className?: string;
  children: ReactNode;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
};

/**
 * Controlled native <dialog>. The browser provides focus trap, Esc, inert background and the
 * top layer; this only mirrors `open` onto showModal()/close().
 */
export function Dialog({
  open,
  onClose,
  lightDismiss,
  alert,
  side,
  className,
  children,
  ...aria
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const handleClose = useEffectEvent(() => onClose());

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const close = () => handleClose();
    d.addEventListener("close", close);
    return () => d.removeEventListener("close", close);
  }, []);

  return (
    <dialog
      ref={ref}
      className={cx("sn-dialog", className)}
      data-side={side}
      // closedby="any" is native light dismiss; @snootui/core's enhance() covers older browsers.
      {...(alert
        ? { role: "alertdialog", closedby: "closerequest" }
        : lightDismiss
          ? { closedby: "any", "data-light-dismiss": "" }
          : {})}
      {...aria}
    >
      {children}
    </dialog>
  );
}
