import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Notice } from "./Notice";

/** The kit's text field: grey outline, 4px corners, 12px by 10px padding. */
export const INPUT_CLASS =
  "w-full rounded-[4px] border border-line-strong bg-white px-3 py-2.5 text-sm leading-[1.5] text-ink placeholder:text-muted transition-colors hover:border-ink/50 focus:outline-none focus-visible:border-ink focus-visible:ring-2 focus-visible:ring-ink/15 aria-[invalid=true]:border-tone-red disabled:bg-canvas";

export const TEXTAREA_CLASS = `${INPUT_CLASS} min-h-[120px]`;

/** Native checkbox, ticked in navy. */
export const CHECKBOX_CLASS = "mt-0.5 size-4 shrink-0 accent-ink";

interface FieldProps {
  label: ReactNode;
  htmlFor: string;
  hint?: ReactNode;
  /** The field's error from the API; shown instead of the hint. */
  error?: string;
  optional?: boolean;
  children: ReactNode;
}

/** A label, its input, and a hint or error underneath (linked by fieldA11y). */
export function Field({ label, htmlFor, hint, error, optional, children }: FieldProps) {
  const t = useTranslations("Common");
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-sm font-medium leading-[1.5] text-ink">
        {label}
        {optional && <span className="font-normal text-muted"> {t("optional")}</span>}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-message`} className="text-xs leading-[1.4] text-tone-red">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${htmlFor}-message`} className="text-xs leading-[1.4] text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** The id and aria attributes for an input inside a Field, so its hint or error is read out with it. */
export function fieldA11y(id: string, error?: string, hasHint = false) {
  return {
    id,
    "aria-invalid": error ? (true as const) : undefined,
    "aria-describedby": error || hasHint ? `${id}-message` : undefined,
  };
}

/** A form-level error (not tied to one field). */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Notice tone="red" role="alert">
      {message}
    </Notice>
  );
}
