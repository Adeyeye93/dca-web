"use client";

import { ChevronDown, ConciergeBell, HeartHandshake, Plane, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dropdown, DROPDOWN_ITEM } from "@/components/app/Dropdown";
import { Link } from "@/i18n/navigation";

const REQUESTS = [
  { href: "/humanitarian/new", label: "humanitarian", icon: HeartHandshake },
  { href: "/concierge/new", label: "concierge", icon: ConciergeBell },
  { href: "/repatriation/new", label: "repatriation", icon: Plane },
] as const;

/** The way to start something new: the three request types with a submission flow. */
export function NewRequestMenu() {
  const t = useTranslations("Dashboard");
  return (
    <Dropdown
      buttonClassName="inline-flex items-center gap-2 rounded-[4px] border border-ink bg-ink px-3 py-2 text-sm font-medium leading-[1.5] text-white hover:bg-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      label={
        <>
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          {t("newRequest")}
          <ChevronDown size={16} aria-hidden="true" />
        </>
      }
    >
      {(close) => (
        <div className="flex flex-col">
          {REQUESTS.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={DROPDOWN_ITEM} onClick={close}>
              <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
              {t(`newRequestItems.${label}`)}
            </Link>
          ))}
        </div>
      )}
    </Dropdown>
  );
}
