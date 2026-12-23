import Image from "next/image";
import {
  ArrowDown,
  Briefcase,
  ConciergeBell,
  GraduationCap,
  HandHeart,
  HeartHandshake,
  LifeBuoy,
  Megaphone,
  Plane,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { AuthRedirect } from "@/components/landing/AuthRedirect";
import { LandingNav } from "@/components/landing/LandingNav";
import { PromiseCarousel } from "@/components/landing/PromiseCarousel";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { preloadBrandFonts } from "@/styles/preloadBrandFonts";
import { asLocale } from "@/i18n/routing";
import "@/styles/brand.css";
import "./landing.css";
import { Link } from "@/i18n/navigation";

// Built from the "Travel Agency Landing Page UI" Figma design (layout,
// type, colour and imagery), with DCA's own content in place of the travel
// copy.

const BENEFITS: { key: "humanitarian" | "repatriation" | "concierge" | "education" | "career" | "advocacy" | "solidarity"; icon: LucideIcon }[] = [
  { key: "humanitarian", icon: HeartHandshake },
  { key: "repatriation", icon: Plane },
  { key: "concierge", icon: ConciergeBell },
  { key: "education", icon: GraduationCap },
  { key: "career", icon: Briefcase },
  { key: "advocacy", icon: Megaphone },
  { key: "solidarity", icon: HandHeart },
];

const STEPS: { key: "account" | "family" | "support"; icon: LucideIcon; color: string }[] = [
  { key: "account", icon: UserPlus, color: "#F0BB1F" },
  { key: "family", icon: Users, color: "#F15A2B" },
  { key: "support", icon: LifeBuoy, color: "#006380" },
];

const OTHER_REGIONS = ["us", "canada", "australia", "japan", "origin"] as const;

const PARTNER_TYPES = ["community", "service", "humanitarian"] as const;

/**
 * The design's faint "+" grids. Each string is a row of 5 cells: "." empty,
 * "+" grey, "c" coral, "p" purple.
 */
const BENEFITS_PLUS = ["c++++", "+++++", "++p++", ".++++", "..+++"];
const CTA_PLUS = ["..++c", "..+++", "..p++", ".++++", "+.+++"];

function PlusGrid({ rows, className }: { rows: string[]; className: string }) {
  return (
    <div className={`lp-plus ${className}`} aria-hidden="true">
      {rows.flatMap((row, rowIndex) =>
        row.split("").map((cell, colIndex) => (
          <span
            key={`${rowIndex}-${colIndex}`}
            className={cell === "c" ? "is-coral" : cell === "p" ? "is-purple" : undefined}
          >
            {cell === "." ? "" : "+"}
          </span>
        ))
      )}
    </div>
  );
}

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(asLocale(locale));
  const t = await getTranslations("Landing");
  const tLegal = await getTranslations("Legal");
  const year = new Date().getFullYear();
  preloadBrandFonts();

  return (
    <div className="brand-root lp-root">
      <AuthRedirect />
      <a className="lp-skip-link" href="#main-content">
        {t("skip")}
      </a>

      <div className="lp-top">
        <Image
          className="lp-hero-backdrop"
          src="/landing/hero-backdrop.svg"
          alt=""
          width={2072}
          height={933}
          priority
        />
        <LandingNav />

        <main id="main-content">
          <section className="lp-hero" aria-labelledby="hero-heading">
            <div className="lp-container lp-hero-inner">
              <div className="lp-hero-copy">
                <p className="lp-hero-tagline">{t("hero.tagline")}</p>
                <h1 id="hero-heading" className="lp-hero-title">
                  {t.rich("hero.title", {
                    br: () => <br className="lp-hero-break" />,
                    underline: (chunks) => <span className="lp-underlined">{chunks}</span>,
                  })}
                </h1>
                <p className="lp-hero-desc">
                  {t("hero.description")}
                </p>
                <div className="lp-hero-actions">
                  <Link href="/register" className="lp-btn-primary">
                    {t("hero.join")}
                  </Link>
                  <a href="#how-it-works" className="lp-hero-secondary">
                    <span className="lp-round-btn" aria-hidden="true">
                      <ArrowDown size={20} strokeWidth={2.4} />
                    </span>
                    {t("hero.howItWorks")}
                  </a>
                </div>
              </div>

              <div className="lp-hero-visual" aria-hidden="true">
                <span className="lp-plane lp-plane-back">
                  <Image src="/landing/plane.svg" alt="" width={128} height={70} />
                </span>
                <Image
                  className="lp-traveller"
                  src="/landing/traveller.png"
                  alt=""
                  width={765}
                  height={764}
                  priority
                  sizes="(max-width: 900px) 460px, 765px"
                />
                <span className="lp-plane lp-plane-front">
                  <Image src="/landing/plane.svg" alt="" width={128} height={70} />
                </span>
              </div>
            </div>
          </section>

          <section id="benefits" className="lp-benefits" aria-labelledby="benefits-heading">
            <PlusGrid rows={BENEFITS_PLUS} className="lp-plus-benefits" />
            <div className="lp-container">
              <p className="lp-eyebrow lp-eyebrow-upper lp-center">{t("benefits.eyebrow")}</p>
              <h2 id="benefits-heading" className="lp-h2 lp-center">
                {t("benefits.title")}
              </h2>
              <ul className="lp-benefit-grid">
                {BENEFITS.map((benefit, index) => {
                  const Icon = benefit.icon;
                  return (
                    // The second card starts highlighted, as in the design;
                    // hovering another card moves the highlight to it.
                    <li key={benefit.key} className={`lp-benefit${index === 1 ? " is-featured" : ""}`}>
                      <span className="lp-benefit-icon" aria-hidden="true">
                        <span className="lp-benefit-blob" />
                        <Icon size={52} strokeWidth={1.4} />
                      </span>
                      <h3 className="lp-benefit-title">{t(`benefits.items.${benefit.key}.title`)}</h3>
                      <p className="lp-benefit-desc">{t(`benefits.items.${benefit.key}.description`)}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <section id="community" className="lp-places" aria-labelledby="community-heading">
            <div className="lp-container">
              <p className="lp-eyebrow lp-center">{t("places.eyebrow")}</p>
              <h2 id="community-heading" className="lp-h2 lp-center">
                {t("places.title")}
              </h2>
              <div className="lp-place-grid">
                <Image className="lp-places-spiral" src="/landing/spiral.svg" alt="" width={97} height={253} />
                <article className="lp-place">
                  <Image
                    className="lp-place-photo"
                    src="/landing/place-rome.png"
                    alt={t("places.romeAlt")}
                    width={314}
                    height={457}
                  />
                  <div className="lp-place-panel">
                    <h3 className="lp-place-title">{t("places.europe")}</h3>
                    <p className="lp-place-meta">
                      <Image src="/landing/navigation.svg" alt="" width={16} height={16} />
                      {t("places.membersAndPartners")}
                    </p>
                  </div>
                </article>
                <article className="lp-place">
                  <Image
                    className="lp-place-photo"
                    src="/landing/place-london.jpg"
                    alt={t("places.londonAlt")}
                    width={314}
                    height={457}
                  />
                  <div className="lp-place-panel">
                    <h3 className="lp-place-title">{t("places.unitedKingdom")}</h3>
                    <p className="lp-place-meta">
                      <Image src="/landing/navigation.svg" alt="" width={16} height={16} />
                      {t("places.membersAndPartners")}
                    </p>
                  </div>
                </article>
                <article className="lp-place lp-place-home">
                  <ul className="lp-place-regions">
                    {OTHER_REGIONS.map((region) => (
                      <li key={region}>
                        <Image src="/landing/navigation.svg" alt="" width={16} height={16} />
                        {t(`places.regions.${region}`)}
                      </li>
                    ))}
                  </ul>
                  <div className="lp-place-panel">
                    <h3 className="lp-place-title">{t("places.home")}</h3>
                    <p className="lp-place-meta">
                      <Image src="/landing/navigation.svg" alt="" width={16} height={16} />
                      {t("places.moreRegions", { count: OTHER_REGIONS.length })}
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <section id="how-it-works" className="lp-steps" aria-labelledby="steps-heading">
            <div className="lp-container lp-steps-inner">
              <div className="lp-steps-copy">
                <p className="lp-eyebrow">{t("steps.eyebrow")}</p>
                <h2 id="steps-heading" className="lp-h2">
                  {t.rich("steps.title", { br: () => <br /> })}
                </h2>
                <ol className="lp-step-list">
                  {STEPS.map((step) => {
                    const Icon = step.icon;
                    return (
                      <li key={step.key} className="lp-step">
                        <span className="lp-step-icon" style={{ backgroundColor: step.color }} aria-hidden="true">
                          <Icon size={22} color="#FFFFFF" strokeWidth={2} />
                        </span>
                        <div>
                          <h3 className="lp-step-title">{t(`steps.items.${step.key}.title`)}</h3>
                          <p className="lp-step-desc">{t(`steps.items.${step.key}.description`)}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div
                className="lp-mockup"
                role="img"
                aria-label={t("steps.illustration")}
              >
                <Image className="lp-mockup-glow" src="/landing/card-glow.svg" alt="" width={654} height={667} />
                <div className="lp-mockup-card">
                  <Image className="lp-mockup-photo" src="/landing/card-photo.jpg" alt="" width={321} height={161} />
                  <p className="lp-mockup-title">{t("steps.mockup.familyAccount")}</p>
                  <p className="lp-mockup-meta">
                    <span>{t("steps.mockup.adults")}</span>
                    <Image className="lp-mockup-divider" src="/landing/divider.svg" alt="" width={16} height={1} />
                    <span>{t("steps.mockup.dependents")}</span>
                  </p>
                  <div className="lp-mockup-options">
                    <span className="lp-mockup-option">
                      <Image src="/landing/option-circle.svg" alt="" width={36} height={36} />
                      <span className="lp-mockup-leaf">
                        <Image src="/landing/leaf-a.svg" alt="" width={14} height={14} />
                        <Image className="lp-mockup-leaf-b" src="/landing/leaf-b.svg" alt="" width={11} height={11} />
                      </span>
                    </span>
                    <span className="lp-mockup-option">
                      <Image src="/landing/option-circle.svg" alt="" width={36} height={36} />
                      <Image className="lp-mockup-map" src="/landing/map.svg" alt="" width={14} height={14} />
                    </span>
                    <Image className="lp-mockup-option" src="/landing/send.svg" alt="" width={36} height={36} />
                  </div>
                  <p className="lp-mockup-footer">
                    <Image className="lp-mockup-building" src="/landing/building.svg" alt="" width={16} height={16} />
                    {t("steps.mockup.people")}
                  </p>
                  <Image className="lp-mockup-heart" src="/landing/heart.svg" alt="" width={20} height={19} />
                </div>
                <div className="lp-mockup-status">
                  <span className="lp-mockup-thumb">
                    <Image className="lp-mockup-thumb-shadow" src="/landing/thumb-shadow.svg" alt="" width={62} height={65} />
                    <span className="lp-mockup-thumb-clip">
                      <Image src="/landing/card-thumb.png" alt="" width={74} height={66} />
                    </span>
                  </span>
                  <p className="lp-mockup-status-label">{t("steps.mockup.ongoing")}</p>
                  <p className="lp-mockup-status-title">{t("steps.mockup.conciergeRequest")}</p>
                  <p className="lp-mockup-progress-text">
                    {t.rich("steps.mockup.completed", { pct: (chunks) => <span>{chunks}</span> })}
                  </p>
                  <span className="lp-mockup-progress">
                    <span />
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section id="promise" className="lp-promise-section" aria-labelledby="promise-heading">
            <PromiseCarousel />
          </section>

          <section id="partners" className="lp-partners" aria-labelledby="partners-heading">
            <div className="lp-container">
              <h2 id="partners-heading" className="lp-eyebrow lp-center">
                {t("partners.title")}
              </h2>
              <ul className="lp-partner-list">
                {PARTNER_TYPES.map((partner, index) => (
                  <li key={partner} className={index === 1 ? "is-featured" : undefined}>
                    {t(`partners.types.${partner}`)}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="lp-cta-section" aria-labelledby="cta-heading">
            <div className="lp-cta-outer">
              <div className="lp-cta">
                <Image className="lp-cta-circles-top" src="/landing/circles-top.svg" alt="" width={285} height={291} />
                <span className="lp-cta-circles-bottom">
                  <Image src="/landing/circles-bottom.svg" alt="" width={389} height={397} />
                </span>
                <h2 id="cta-heading" className="lp-cta-title">
                  {t.rich("cta.title", { br: () => <br className="lp-cta-break" /> })}
                </h2>
                <div className="lp-cta-actions">
                  <Link href="/register" className="lp-btn-gradient">
                    {t("cta.join")}
                  </Link>
                  <Link href="/login" className="lp-btn-white">
                    {t("cta.haveAccount")}
                  </Link>
                </div>
              </div>
              <Image className="lp-cta-badge" src="/landing/send-badge.svg" alt="" width={70} height={70} />
              <PlusGrid rows={CTA_PLUS} className="lp-plus-cta" />
            </div>
          </section>
        </main>
      </div>

      <footer className="lp-footer">
        <Image className="lp-footer-glow" src="/landing/footer-glow.svg" alt="" width={779} height={797} />
        <div className="lp-container lp-footer-grid">
          <div className="lp-footer-brand">
            <p className="lp-footer-logo">DCA.</p>
            <p className="lp-footer-tagline">
              {t("footer.tagline")}
            </p>
          </div>
          <nav className="lp-footer-cols" aria-label={t("footer.label")}>
            <div>
              <h2 className="lp-footer-heading">{t("footer.membership")}</h2>
              <ul>
                <li>
                  <a href="#benefits">{t("footer.benefits")}</a>
                </li>
                <li>
                  <a href="#how-it-works">{t("footer.howItWorks")}</a>
                </li>
                <li>
                  <Link href="/register">{t("footer.join")}</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="lp-footer-heading">{t("footer.community")}</h2>
              <ul>
                <li>
                  <a href="#community">{t("footer.where")}</a>
                </li>
                <li>
                  <a href="#promise">{t("footer.promise")}</a>
                </li>
                <li>
                  <a href="#partners">{t("footer.partners")}</a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="lp-footer-heading">{t("footer.members")}</h2>
              <ul>
                <li>
                  <Link href="/login">{t("footer.signIn")}</Link>
                </li>
                <li>
                  <Link href="/register">{t("footer.createAccount")}</Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <p className="lp-footer-copy">{t("footer.copyright", { year })}</p>
        <nav className="lp-footer-legal" aria-label={tLegal("eyebrow")}>
          <Link href="/legal/terms">{tLegal("terms.title")}</Link>
          <Link href="/legal/privacy">{tLegal("privacy.title")}</Link>
        </nav>
      </footer>
    </div>
  );
}
