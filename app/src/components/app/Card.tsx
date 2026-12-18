import type { ReactNode } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";

interface CardProps {
  title?: ReactNode;
  /** Gives the card's heading an id so the section can be labelled by it. */
  titleId?: string;
  /** Buttons or links on the right of the title row. */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}

/** The kit's white card: 1px grey border, 4px corners, 20px padding. */
export function Card({ title, titleId, actions, children, className = "", id }: CardProps) {
  return (
    <section
      id={id}
      aria-labelledby={title && titleId ? titleId : undefined}
      className={`flex min-w-0 flex-col gap-4 rounded-[4px] border border-line bg-white p-5 ${className}`}
    >
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {title && (
            <h2 id={titleId} className="text-xl font-medium leading-[1.2] text-ink">
              {title}
            </h2>
          )}
          {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  /** When set, the whole card is a link and shows the kit's caret. */
  href?: string;
}

/** The kit's figure card: icon tile, small grey label, 28px figure. */
export function StatCard({ icon: Icon, label, value, href }: StatCardProps) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span className="flex bg-wash p-1 text-ink">
          <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
        </span>
        {href && <ChevronRight size={14} strokeWidth={2.25} className="text-ink rtl:-scale-x-100" aria-hidden="true" />}
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium leading-[1.5] text-muted">{label}</p>
        <p className="text-[22px] font-medium leading-[1.2] text-ink sm:text-[28px]">{value}</p>
      </div>
    </>
  );
  const classes = "flex min-w-0 flex-col justify-center gap-3 rounded-[4px] border border-line bg-white p-4 sm:p-5";
  return href ? (
    <Link
      href={href}
      className={`${classes} transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
    >
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}
