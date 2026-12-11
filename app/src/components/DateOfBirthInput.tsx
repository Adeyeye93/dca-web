import type { InputHTMLAttributes } from "react";
import { todayIso } from "@/lib/ages";

type DateOfBirthInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "max">;

/**
 * A native date picker that sends YYYY-MM-DD, the format the API expects, and
 * stops at today. The backend also refuses future and implausible dates.
 * `max` comes from the browser's own date, so a server render (in UTC) can
 * differ by a day. suppressHydrationWarning covers that one attribute.
 *
 * Set autoComplete="bday" only when the person is entering their OWN date of
 * birth. On a sponsor's form, the browser would otherwise fill in the
 * sponsor's birthday for someone else.
 */
export function DateOfBirthInput({ autoComplete = "off", ...props }: DateOfBirthInputProps) {
  return (
    <input type="date" max={todayIso()} autoComplete={autoComplete} suppressHydrationWarning {...props} />
  );
}
