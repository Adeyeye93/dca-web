import type { ReactNode } from "react";

export type Tone = "orange" | "blue" | "purple" | "red" | "green" | "neutral";

// Whole class names (not built from strings) so Tailwind can find them.
const TONES: Record<Tone, { text: string; bg: string; dot: string }> = {
  orange: { text: "text-tone-orange", bg: "bg-tone-orange-bg", dot: "bg-tone-orange-dot" },
  blue: { text: "text-tone-blue", bg: "bg-tone-blue-bg", dot: "bg-tone-blue-dot" },
  purple: { text: "text-tone-purple", bg: "bg-tone-purple-bg", dot: "bg-tone-purple-dot" },
  red: { text: "text-tone-red", bg: "bg-tone-red-bg", dot: "bg-tone-red-dot" },
  green: { text: "text-tone-green", bg: "bg-tone-green-bg", dot: "bg-tone-green-dot" },
  neutral: { text: "text-tone-neutral", bg: "bg-tone-neutral-bg", dot: "bg-tone-neutral-dot" },
};

/** The kit's round status chip with a dot ("Active", "Lead"). */
export function StatusPill({ tone, children }: { tone: Tone; children: ReactNode }) {
  const t = TONES[tone];
  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium leading-[1.4] ${t.bg} ${t.text}`}
    >
      <span className={`size-2 shrink-0 rounded-full ${t.dot}`} aria-hidden="true" />
      {children}
    </span>
  );
}

/** The kit's square-cornered tag (the dated badges in "Upcoming Agenda"). */
export function Tag({ tone, children }: { tone: Tone; children: ReactNode }) {
  const t = TONES[tone];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-[4px] px-1.5 py-1 text-xs font-medium leading-[18px] ${t.bg} ${t.text}`}
    >
      {children}
    </span>
  );
}
