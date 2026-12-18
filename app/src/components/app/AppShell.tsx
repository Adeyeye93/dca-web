"use client";

import { useState, type ReactNode } from "react";
import {
  BookOpen,
  Briefcase,
  CalendarDays,
  ChevronDown,
  ConciergeBell,
  HeartHandshake,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Plane,
  Presentation,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { DcaMark } from "@/components/DcaMark";
import { useAuth } from "@/context/AuthContext";
import { useLabels } from "@/i18n/useLabels";
import { Dropdown, DROPDOWN_ITEM } from "./Dropdown";
import "@/styles/app-fonts.css";
import { Link, usePathname } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";

type NavKey =
  | "dashboard" | "family" | "humanitarian" | "concierge" | "repatriation"
  | "resources" | "seminars" | "careerReferrals" | "changePassword" | "dateOfBirth";

interface NavItem {
  href: string;
  /** Key in the App.nav messages. */
  label: NavKey;
  icon: LucideIcon;
}

interface NavGroup {
  /** Small uppercase label (key in App.nav), as the kit's "DATABASE". Omit for the top group. */
  label?: "support" | "education";
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      { href: "/dashboard", label: "dashboard", icon: LayoutDashboard },
      { href: "/family", label: "family", icon: Users },
    ],
  },
  {
    label: "support",
    items: [
      { href: "/humanitarian", label: "humanitarian", icon: HeartHandshake },
      { href: "/concierge", label: "concierge", icon: ConciergeBell },
      { href: "/repatriation", label: "repatriation", icon: Plane },
    ],
  },
  {
    label: "education",
    items: [
      { href: "/education/resources", label: "resources", icon: BookOpen },
      { href: "/education/seminars", label: "seminars", icon: Presentation },
      { href: "/education/career-referrals", label: "careerReferrals", icon: Briefcase },
    ],
  },
];

/** The kit's unlabelled bottom group (its "Integrations" and "Settings"). */
const NAV_ACCOUNT: NavItem[] = [
  { href: "/account/change-password", label: "changePassword", icon: KeyRound },
  { href: "/account/date-of-birth", label: "dateOfBirth", icon: CalendarDays },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initials(first: string, last: string, email: string): string {
  const letters = `${first.trim()[0] ?? ""}${last.trim()[0] ?? ""}`;
  return (letters || email[0] || "?").toUpperCase();
}

function NavLink({ item, pathname, onNavigate }: { item: NavItem; pathname: string; onNavigate: () => void }) {
  const t = useTranslations("App.nav");
  const active = isActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={`flex h-9 items-center gap-3 rounded-[4px] p-2 text-sm font-medium leading-[1.5] transition-colors focus-visible:outline-2 focus-visible:outline-ink ${
        active ? "bg-wash text-ink" : "text-muted hover:bg-wash/70 hover:text-ink"
      }`}
    >
      <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
      {t(item.label)}
    </Link>
  );
}

/**
 * The signed-in layout from the Venture CRM kit: a 248px sidebar, a 72px
 * top bar with the member's menu, and the page beside them. Below 1024px the
 * sidebar slides in from the left.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const t = useTranslations("App");
  const labels = useLabels();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);

  const firstName = user?.first_name ?? "";
  const lastName = user?.last_name ?? "";
  const shortName = [firstName, lastName ? `${lastName[0]}.` : ""].filter(Boolean).join(" ") || user?.email || "";
  const userInitials = initials(firstName, lastName, user?.email ?? "");
  const account = user?.account ?? null;
  const closeNav = () => setNavOpen(false);

  return (
    <div className="flex min-h-screen bg-white font-app text-ink">
      <a
        href="#app-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-[4px] focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        {t("skip")}
      </a>

      {navOpen && (
        <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" aria-hidden="true" onClick={() => setNavOpen(false)} />
      )}

      <aside
        id="app-sidebar"
        aria-label={t("nav.label")}
        className={`fixed inset-y-0 start-0 z-40 flex w-[248px] flex-col justify-between border-e border-line bg-canvas transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          navOpen ? "translate-x-0" : "-translate-x-full max-lg:rtl:translate-x-full"
        }`}
      >
        <div className="flex min-h-0 flex-col gap-5 overflow-y-auto">
          <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-line px-7">
            <Link href="/dashboard" className="flex items-center gap-3" onClick={() => setNavOpen(false)}>
              <DcaMark size={28} />
              <span className="text-xl font-medium leading-[1.4] text-ink">{t("brand")}</span>
            </Link>
            <button
              type="button"
              onClick={() => setNavOpen(false)}
              className="flex size-7 items-center justify-center rounded-[2px] bg-wash text-muted lg:hidden"
              aria-label={t("closeMenu")}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label={t("nav.sections")} className="flex flex-col gap-5">
            {NAV_GROUPS.map((group, groupIndex) => (
              <div key={group.label ?? "main"} className="flex flex-col gap-5">
                {groupIndex > 0 && <hr className="border-line" />}
                <div className="flex flex-col gap-1 px-4">
                  {group.label && (
                    <p className="px-2 py-1 text-xs font-medium uppercase leading-[1.4] text-muted">{t(`nav.${group.label}`)}</p>
                  )}
                  {group.items.map((item) => (
                    <NavLink key={item.href} item={item} pathname={pathname} onNavigate={closeNav} />
                  ))}
                </div>
              </div>
            ))}
            <hr className="border-line" />
            <div className="flex flex-col gap-2 px-4 pb-5">
              {NAV_ACCOUNT.map((item) => (
                <NavLink key={item.href} item={item} pathname={pathname} onNavigate={closeNav} />
              ))}
            </div>
          </nav>
        </div>

        {/* The kit's workspace row; here, the member's own membership. */}
        <div className="flex shrink-0 items-center gap-3 border-t border-line px-4 py-5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[4px] bg-wash text-sm font-medium text-ink">
            {userInitials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium leading-[1.5] text-ink">
              {account ? labels.accountType(account.account_type) : t("membershipPending")}
            </p>
            {account && <p className="truncate text-xs leading-[1.4] text-muted">{t("memberId", { id: account.member_id })}</p>}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-line bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              aria-expanded={navOpen}
              aria-controls="app-sidebar"
              className="flex size-9 items-center justify-center rounded-[4px] text-ink hover:bg-wash lg:hidden"
            >
              <Menu size={22} aria-hidden="true" />
              <span className="sr-only">{t("openMenu")}</span>
            </button>
            <p className="hidden text-sm text-muted sm:block">
              {firstName ? t("welcome", { name: firstName }) : t("welcomeNoName")}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LocaleSwitcher />
            <Dropdown
              ariaLabel={t("accountMenu", { name: shortName })}
              buttonClassName="flex items-center gap-3 rounded-[4px] p-1 text-sm font-medium leading-[1.5] text-ink hover:bg-wash focus-visible:outline-2 focus-visible:outline-ink"
              label={
                <>
                  <span className="flex size-8 items-center justify-center rounded-full bg-wash text-xs font-medium text-ink">
                    {userInitials}
                  </span>
                  <span dir="auto" className="hidden max-w-[160px] truncate sm:inline">{shortName}</span>
                  <ChevronDown size={16} aria-hidden="true" />
                </>
              }
            >
              {(close) => (
                <>
                  <div className="border-b border-line px-2 pb-2 pt-1">
                    <p className="truncate text-sm font-medium text-ink">
                    <bdi>{[firstName, lastName].filter(Boolean).join(" ")}</bdi>
                  </p>
                    <p className="truncate text-xs text-muted">
                    <bdi>{user?.email}</bdi>
                  </p>
                  </div>
                  <div className="flex flex-col pt-2">
                    {NAV_ACCOUNT.map((item) => (
                      <Link key={item.href} href={item.href} className={DROPDOWN_ITEM} onClick={close}>
                        <item.icon size={16} strokeWidth={1.75} aria-hidden="true" />
                        {t(`nav.${item.label}`)}
                      </Link>
                    ))}
                    <button
                      type="button"
                      className={DROPDOWN_ITEM}
                      onClick={() => {
                        close();
                        void logout();
                      }}
                    >
                      <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                      {t("logOut")}
                    </button>
                  </div>
                </>
              )}
            </Dropdown>
          </div>
        </header>

        <main id="app-content" className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
