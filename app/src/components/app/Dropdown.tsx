"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

interface DropdownProps {
  /** Renders the trigger's contents; the trigger itself is a button. */
  label: ReactNode;
  /** Accessible name when the label is not plain text. */
  ariaLabel?: string;
  buttonClassName: string;
  align?: "left" | "right";
  /** The panel's contents. Call close() after an item is chosen. */
  children: (close: () => void) => ReactNode;
}

/**
 * A button that shows a small panel of links or actions (a disclosure, not
 * an ARIA menu, so Tab and Enter work as everywhere else). Closes on an
 * outside click or Escape, and hands focus back to the button on Escape.
 */
export function Dropdown({ label, ariaLabel, buttonClassName, align = "right", children }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={ariaLabel}
        onClick={() => setOpen((value) => !value)}
        className={buttonClassName}
      >
        {label}
      </button>
      <div
        id={panelId}
        hidden={!open}
        className={`absolute top-[calc(100%+8px)] z-50 min-w-[220px] rounded-[4px] border border-line bg-white p-2 shadow-[0_12px_32px_rgba(0,0,0,0.08)] ${
          align === "right" ? "right-0" : "left-0"
        }`}
      >
        {children(() => setOpen(false))}
      </div>
    </div>
  );
}

/** One row in a Dropdown panel. Give it either href (rendered by the caller) or use as a button. */
export const DROPDOWN_ITEM =
  "flex w-full items-center gap-3 rounded-[4px] px-2 py-2 text-left text-sm font-medium leading-[1.5] text-ink hover:bg-wash focus-visible:outline-2 focus-visible:outline-ink";
