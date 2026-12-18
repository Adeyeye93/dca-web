import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

export interface DetailItem {
  label: string;
  value: ReactNode;
}

/** Label-over-value pairs, as in the side column of the kit's task details. */
export function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <dl className="flex flex-col gap-4 text-sm leading-[1.5]">
      {items.map(({ label, value }) => (
        <div key={label} className="flex flex-col gap-1">
          <dt className="text-muted">{label}</dt>
          <dd className="whitespace-pre-wrap font-medium text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Main content beside a 300px side column on wide screens; stacked below 1280px. */
export function DetailLayout({ main, side }: { main: ReactNode; side: ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-6">{main}</div>
      <div className="flex min-w-0 flex-col gap-6">{side}</div>
    </div>
  );
}

/** A grey placeholder block while content loads. */
export function LoadingBlock({ className = "h-[160px]" }: { className?: string }) {
  const t = useTranslations("Common");
  return (
    <>
      <div className={`animate-pulse rounded-[4px] border border-line bg-canvas ${className}`} aria-hidden="true" />
      <p className="sr-only" role="status">
        {t("loading")}
      </p>
    </>
  );
}
