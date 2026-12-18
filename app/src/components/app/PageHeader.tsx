import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** A way back to the parent page, shown above the title. */
  back?: { href: string; label: string };
}

/** The kit's section header: the page title in a white band with a rule underneath. */
export function PageHeader({ title, description, actions, back }: PageHeaderProps) {
  return (
    <div className="flex min-h-[69px] flex-wrap items-center justify-between gap-4 border-b border-line bg-white px-4 py-4 sm:px-8">
      <div className="min-w-0">
        {back && (
          <Link
            href={back.href}
            className="mb-2 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-ink"
          >
            <ArrowLeft size={14} className="rtl:-scale-x-100" aria-hidden="true" />
            {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-medium leading-[1.2] text-ink">{title}</h1>
        {description && <p className="mt-1 text-sm leading-[1.5] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-4">{actions}</div>}
    </div>
  );
}

/** Page content below the header: 32px padding, 24px between rows, as in the kit. */
export function PageBody({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-6 p-4 sm:p-8">{children}</div>;
}
