import type { ReactNode } from "react";
import type { Tone } from "./Badge";

const TONE_CLASSES: Record<Tone, { box: string; title: string }> = {
  orange: { box: "bg-tone-orange-bg border-[#f0dcc2]", title: "text-tone-orange" },
  blue: { box: "bg-tone-blue-bg border-[#d3defb]", title: "text-tone-blue" },
  purple: { box: "bg-tone-purple-bg border-[#e6d4ec]", title: "text-tone-purple" },
  red: { box: "bg-tone-red-bg border-[#ebcfcf]", title: "text-tone-red" },
  green: { box: "bg-tone-green-bg border-[#d2e6d7]", title: "text-tone-green" },
  neutral: { box: "bg-canvas border-line", title: "text-ink" },
};

interface NoticeProps {
  tone: Tone;
  title?: string;
  children: ReactNode;
  /** A button or link on the right. */
  action?: ReactNode;
  role?: "status" | "alert";
}

/** A one-line message band in one of the kit's soft colours. */
export function Notice({ tone, title, children, action, role }: NoticeProps) {
  const t = TONE_CLASSES[tone];
  return (
    <div
      role={role}
      className={`flex flex-col gap-3 rounded-[4px] border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${t.box}`}
    >
      <div className="text-sm leading-[1.5] text-ink">
        {title && <p className={`font-medium ${t.title}`}>{title}</p>}
        <div>{children}</div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
