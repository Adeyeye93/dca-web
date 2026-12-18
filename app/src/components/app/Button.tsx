import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";

type Variant = "primary" | "secondary" | "danger";

const BASE =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[4px] border px-3 py-2 text-sm font-medium leading-[1.5] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS: Record<Variant, string> = {
  primary: "border-ink bg-ink text-white hover:bg-ink-hover",
  secondary: "border-ink bg-white text-ink hover:bg-wash",
  /** Only for removing something, after the member has been asked to confirm. */
  danger: "border-tone-red bg-tone-red text-white hover:bg-[#8a3a3a]",
};

interface CommonProps {
  variant?: Variant;
  icon?: LucideIcon;
  children: ReactNode;
}

function Content({ icon: Icon, children }: Pick<CommonProps, "icon" | "children">) {
  return (
    <>
      {Icon && <Icon size={16} strokeWidth={1.75} aria-hidden="true" />}
      {children}
    </>
  );
}

/** The kit's buttons: navy filled (primary) or navy outline (secondary). */
export function Button({
  variant = "primary",
  icon,
  children,
  className = "",
  type = "button",
  ...props
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props}>
      <Content icon={icon}>{children}</Content>
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  icon,
  children,
  className = "",
  ...props
}: CommonProps & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props}>
      <Content icon={icon}>{children}</Content>
    </Link>
  );
}
