import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { DcaMark } from "@/components/DcaMark";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { preloadBrandFonts } from "@/styles/preloadBrandFonts";
import { Link } from "@/i18n/navigation";
import { asLocale } from "@/i18n/routing";
import "@/styles/brand.css";
import "./legal.css";

export type LegalDocumentKind = "terms" | "privacy";

/** The page title, e.g. "Terms of Service · Diaspora Care Alliance". */
export async function legalMetadata(params: Promise<{ locale: string }>, kind: LegalDocumentKind): Promise<Metadata> {
  const locale = asLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "Legal" });
  const tMetadata = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: `${t(`${kind}.title`)} · ${tMetadata("title")}`,
    // Placeholders for now: keep them out of search results until the
    // real text is in.
    robots: { index: false },
  };
}

/**
 * The Terms of Service and Privacy Policy pages, at /terms and /privacy:
 * the addresses the live backend's TERMS_URL and PRIVACY_URL link to. For
 * now each one says the document is on its way. When the text arrives it
 * goes in <main> here.
 */
export function LegalDocument({ kind }: { kind: LegalDocumentKind }) {
  const t = useTranslations("Legal");
  const tAuth = useTranslations("Auth");
  preloadBrandFonts();
  return (
    <div className="brand-root legal-root">
      <header className="legal-header">
        <Link href="/" className="legal-brand">
          <DcaMark size={36} />
          <span>{tAuth("brand")}</span>
        </Link>
        {/* On phones the full menu doesn't fit beside the name, so show the compact one. */}
        <LocaleSwitcher className="max-sm:hidden" />
        <LocaleSwitcher compact className="sm:hidden" />
      </header>

      <main className="legal-main">
        <p className="legal-eyebrow">{t("eyebrow")}</p>
        <h1 className="legal-title">{t(`${kind}.title`)}</h1>
        <p className="legal-pending">{t("pending")}</p>
        <Link href="/" className="legal-back">
          {t("backHome")}
        </Link>
      </main>
    </div>
  );
}
