import type { ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { DcaMark } from "@/components/DcaMark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { preloadBrandFonts } from "@/styles/preloadBrandFonts";
import "@/styles/brand.css";
import "./auth.css";
import { Link } from "@/i18n/navigation";

interface AuthShellProps {
  /** Small coral line above the title, as on the landing page hero. */
  eyebrow: string;
  title: ReactNode;
  subtitle: ReactNode;
  /** The panel's headline. Wrap one word in <AuthUnderline> for the brush stroke. */
  asideHeading: ReactNode;
  asideText: string;
  children: ReactNode;
}

/**
 * The login and register pages, in the landing page's style: the form on
 * the left, and the hero's peach panel, traveller and planes on the right
 * (hidden on small screens).
 */
export function AuthShell({ eyebrow, title, subtitle, asideHeading, asideText, children }: AuthShellProps) {
  const t = useTranslations("Auth");
  preloadBrandFonts();
  return (
    <div className="brand-root auth-root">
      <div className="auth-main">
        <header className="auth-header">
          <Link href="/" className="auth-brand">
            <DcaMark size={36} />
            <span>{t("brand")}</span>
          </Link>
          {/* On phones the full menu doesn't fit beside the name, so show the compact one. */}
          <LocaleSwitcher className="max-sm:hidden" />
          <LocaleSwitcher compact className="sm:hidden" />
        </header>

        <main className="auth-content">
          <p className="auth-eyebrow">{eyebrow}</p>
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </main>
      </div>

      <aside className="auth-aside">
        <div className="auth-aside-panel">
          <div className="auth-aside-copy">
            <p className="auth-aside-heading">{asideHeading}</p>
            <p className="auth-aside-text">{asideText}</p>
          </div>
          <div className="auth-visual" aria-hidden="true">
            <span className="auth-plane auth-plane-back">
              <Image src="/landing/plane.svg" alt="" width={128} height={70} />
            </span>
            <Image
              className="auth-traveller"
              src="/landing/traveller.png"
              alt=""
              width={765}
              height={764}
              priority
              sizes="540px"
            />
            <span className="auth-plane auth-plane-front">
              <Image src="/landing/plane.svg" alt="" width={128} height={70} />
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}

/** The landing page's orange brush stroke under one word. */
export function AuthUnderline({ children }: { children: ReactNode }) {
  return <span className="auth-underlined">{children}</span>;
}
