"use client";
import { type ReactNode, useEffect, useEffectEvent, useRef } from "react";
import { cx } from "./cx.js";

type DialogProps = {
  open: boolean;
  /** Called on Esc, backdrop click (with lightDismiss) or form[method=dialog] submit. */
  onClose: () => void;
  /** Close when the backdrop is clicked. */
  lightDismiss?: boolean;
  className?: string;
  children: ReactNode;
  "aria-labelledby"?: string;
};

/**
 * Controlled native <dialog>. The browser provides focus trap, Esc, inert background and the
 * top layer; this only mirrors `open` onto showModal()/close().
 */
export function Dialog({ open, onClose, lightDismiss, className, children, ...aria }: DialogProps) {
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
      // closedby="any" is native light dismiss; @snootui/core's enhance() covers older browsers.
      {...(lightDismiss ? { closedby: "any", "data-light-dismiss": "" } : {})}
      {...aria}
    >
      {children}
    </dialog>
  );
}
