"use client";
import { ResponsiveTable } from "@/components/responsive-tables";
import { useEffect, useRef, useId } from "react";
export function Drawer({
  title,
  children,
  onClose,
  busy = false,
  className = "",
  initialFocus,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  busy?: boolean;
  className?: string;
  initialFocus?: React.RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement;
    const dialog = ref.current;
    dialog?.showModal();
    initialFocus?.current?.focus();
    return () => {
      dialog?.close();
      if (trigger?.isConnected) trigger.focus();
    };
  }, [initialFocus]);
  return (
    <dialog
      ref={ref}
      className={"drawer " + className}
      aria-labelledby={titleId}
      aria-busy={busy}
      tabIndex={-1}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]',
          ),
        ).filter(
          (control) =>
            control.tabIndex >= 0 &&
            !control.matches(":disabled") &&
            !control.closest("[inert], [hidden]") &&
            control.getClientRects().length > 0 &&
            getComputedStyle(control).visibility === "visible",
        );
        const first = controls[0];
        const last = controls.at(-1);
        if (!first) {
          event.preventDefault();
          event.currentTarget.focus();
          return;
        }
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
    >
      <header>
        <h2 id={titleId}>{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close drawer"
          disabled={busy}
        >
          Close
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function Pill({
  children,
  tone = "success",
}: {
  children: React.ReactNode;
  tone?: "success" | "warning";
}) {
  return <span className={"pill " + tone}>{children}</span>;
}
export function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="field">
      {label}
      <input {...props} />
    </label>
  );
}
export function Table({
  children,
  caption,
}: {
  children: React.ReactNode;
  caption: string;
}) {
  return (
    <div className="table-scroll">
      <ResponsiveTable>
        <caption>{caption}</caption>
        {children}
      </ResponsiveTable>
    </div>
  );
}
