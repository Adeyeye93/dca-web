import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}

/** The kit's section header: the page title in a white band with a rule underneath. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex min-h-[69px] flex-wrap items-center justify-between gap-4 border-b border-line bg-white px-4 py-4 sm:px-8">
      <div className="min-w-0">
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
