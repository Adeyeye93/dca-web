import Link from "next/link";
import { HeartHandshake, Compass, Plane, type LucideIcon } from "lucide-react";

const ACTIONS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/humanitarian/new", label: "Humanitarian\nSupport", icon: HeartHandshake },
  { href: "/concierge/new", label: "Concierge", icon: Compass },
  { href: "/repatriation/new", label: "Repatriation", icon: Plane },
];

/**
 * The primary way a member starts something new — always visible regardless
 * of whether they have existing requests, matching mobile's quick-actions
 * grid (scoped here to the three case-management modules that actually
 * have a submission flow).
 */
export function QuickActions() {
  return (
    <div className="grid grid-cols-3 gap-3">
      {ACTIONS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-colors hover:bg-[#FAF8F3]"
          style={{ borderColor: "#E4E0D6", backgroundColor: "#FFFFFF" }}
        >
          <span
            className="flex h-[52px] w-[52px] items-center justify-center rounded-full"
            style={{ backgroundColor: "#EDE6D6" }}
          >
            <Icon size={22} color="#14333A" />
          </span>
          <span className="whitespace-pre-line text-xs font-medium leading-tight" style={{ color: "#26272B" }}>
            {label}
          </span>
        </Link>
      ))}
    </div>
  );
}
