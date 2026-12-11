import Image from "next/image";
import Link from "next/link";
import { Open_Sans, Poppins, Volkhov } from "next/font/google";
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
import "./landing.css";

// Built from the "Travel Agency Landing Page UI" Figma design (layout,
// type, colour and imagery), with DCA's own content in place of the travel
// copy. Google Sans in the design isn't a web font here, so the nav and
// buttons use Poppins, the design's body face.
const volkhov = Volkhov({ subsets: ["latin"], weight: ["700"], variable: "--font-volkhov" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});
const openSans = Open_Sans({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-open-sans" });

interface Benefit {
  title: string;
  description: string;
  icon: LucideIcon;
}

const BENEFITS: Benefit[] = [
  {
    title: "Humanitarian support",
    description: "Direct assistance and case coordination for members facing emergencies, loss, or hardship.",
    icon: HeartHandshake,
  },
  {
    title: "Repatriation assistance",
    description:
      "Guidance and logistical support for members and families returning home, including in difficult circumstances.",
    icon: Plane,
  },
  {
    title: "Concierge services",
    description:
      "A personal point of contact for members navigating unfamiliar systems, paperwork, or day-to-day needs.",
    icon: ConciergeBell,
  },
  {
    title: "Immigrant education",
    description:
      "Practical courses and resources on settling in, understanding local systems, and building a new life.",
    icon: GraduationCap,
  },
  {
    title: "Career & resettlement",
    description:
      "Employment guidance and resettlement resources for members rebuilding their footing in a new place.",
    icon: Briefcase,
  },
  {
    title: "Advocacy & community",
    description:
      "A collective voice on issues affecting diaspora communities, and real connection to others living the same experience.",
    icon: Megaphone,
  },
  {
    title: "Life Solidarity Program",
    description:
      "A standing support network members and their families can rely on through life’s major milestones and losses.",
    icon: HandHeart,
  },
];

interface Step {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
}

const STEPS: Step[] = [
  {
    title: "Create your account",
    description: "Sign up with your name, email and date of birth. DCA logins are for adults 18 or older.",
    icon: UserPlus,
    color: "#F0BB1F",
  },
  {
    title: "Add your family",
    description: "Add adults with their own login, and children as dependents. Dependents don’t need a login.",
    icon: Users,
    color: "#F15A2B",
  },
  {
    title: "Get support when you need it",
    description: "Ask for humanitarian, concierge or repatriation help from your dashboard, and follow each request.",
    icon: LifeBuoy,
    color: "#006380",
  },
];

const OTHER_REGIONS = ["United States", "Canada", "Australia", "Japan", "Countries of origin"];

const PARTNER_TYPES = ["Community organizations", "Service providers", "Humanitarian organizations"];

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

export default function Home() {
  const year = new Date().getFullYear();

  return (
    <div className={`lp-root ${volkhov.variable} ${poppins.variable} ${openSans.variable}`}>
      <AuthRedirect />
      <a className="lp-skip-link" href="#main-content">
        Skip to main content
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
                <p className="lp-hero-tagline">One community, wherever you are</p>
                <h1 id="hero-heading" className="lp-hero-title">
                  Wherever life
                  <br className="lp-hero-break" /> takes us, we
                  <br className="lp-hero-break" /> stay <span className="lp-underlined">connected</span>
                </h1>
                <p className="lp-hero-desc">
                  DCA brings diaspora members together, with each other, with the communities they&apos;ve
                  joined, and with the families and homelands they continue to support.
                </p>
                <div className="lp-hero-actions">
                  <Link href="/register" className="lp-btn-primary">
                    Join DCA
                  </Link>
                  <a href="#how-it-works" className="lp-hero-secondary">
                    <span className="lp-round-btn" aria-hidden="true">
                      <ArrowDown size={20} strokeWidth={2.4} />
                    </span>
                    How it works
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
              <p className="lp-eyebrow lp-eyebrow-upper lp-center">Membership</p>
              <h2 id="benefits-heading" className="lp-h2 lp-center">
                Support That Follows You
              </h2>
              <ul className="lp-benefit-grid">
                {BENEFITS.map((benefit, index) => {
                  const Icon = benefit.icon;
                  return (
                    // The second card starts highlighted, as in the design;
                    // hovering another card moves the highlight to it.
                    <li key={benefit.title} className={`lp-benefit${index === 1 ? " is-featured" : ""}`}>
                      <span className="lp-benefit-icon" aria-hidden="true">
                        <span className="lp-benefit-blob" />
                        <Icon size={52} strokeWidth={1.4} />
                      </span>
                      <h3 className="lp-benefit-title">{benefit.title}</h3>
                      <p className="lp-benefit-desc">{benefit.description}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <section id="community" className="lp-places" aria-labelledby="community-heading">
            <div className="lp-container">
              <p className="lp-eyebrow lp-center">Our network</p>
              <h2 id="community-heading" className="lp-h2 lp-center">
                A Community That Travels With You
              </h2>
              <div className="lp-place-grid">
                <Image className="lp-places-spiral" src="/landing/spiral.svg" alt="" width={97} height={253} />
                <article className="lp-place">
                  <Image
                    className="lp-place-photo"
                    src="/landing/place-rome.png"
                    alt="The Colosseum in Rome"
                    width={314}
                    height={457}
                  />
                  <div className="lp-place-panel">
                    <h3 className="lp-place-title">Europe</h3>
                    <p className="lp-place-meta">
                      <Image src="/landing/navigation.svg" alt="" width={16} height={16} />
                      Members and partners
                    </p>
                  </div>
                </article>
                <article className="lp-place">
                  <Image
                    className="lp-place-photo"
                    src="/landing/place-london.jpg"
                    alt="Big Ben and the Houses of Parliament in London"
                    width={314}
                    height={457}
                  />
                  <div className="lp-place-panel">
                    <h3 className="lp-place-title">United Kingdom</h3>
                    <p className="lp-place-meta">
                      <Image src="/landing/navigation.svg" alt="" width={16} height={16} />
                      Members and partners
                    </p>
                  </div>
                </article>
                <article className="lp-place lp-place-home">
                  <ul className="lp-place-regions">
                    {OTHER_REGIONS.map((region) => (
                      <li key={region}>
                        <Image src="/landing/navigation.svg" alt="" width={16} height={16} />
                        {region}
                      </li>
                    ))}
                  </ul>
                  <div className="lp-place-panel">
                    <h3 className="lp-place-title">Wherever you call home</h3>
                    <p className="lp-place-meta">
                      <Image src="/landing/navigation.svg" alt="" width={16} height={16} />
                      {OTHER_REGIONS.length} more regions
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <section id="how-it-works" className="lp-steps" aria-labelledby="steps-heading">
            <div className="lp-container lp-steps-inner">
              <div className="lp-steps-copy">
                <p className="lp-eyebrow">Getting started</p>
                <h2 id="steps-heading" className="lp-h2">
                  Join Our Community
                  <br />
                  In 3 Easy Steps
                </h2>
                <ol className="lp-step-list">
                  {STEPS.map((step) => {
                    const Icon = step.icon;
                    return (
                      <li key={step.title} className="lp-step">
                        <span className="lp-step-icon" style={{ backgroundColor: step.color }} aria-hidden="true">
                          <Icon size={22} color="#FFFFFF" strokeWidth={2} />
                        </span>
                        <div>
                          <h3 className="lp-step-title">{step.title}</h3>
                          <p className="lp-step-desc">{step.description}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div
                className="lp-mockup"
                role="img"
                aria-label="Illustration: a family account with three adults and two dependents, and a concierge request that is 40% complete"
              >
                <Image className="lp-mockup-glow" src="/landing/card-glow.svg" alt="" width={654} height={667} />
                <div className="lp-mockup-card">
                  <Image className="lp-mockup-photo" src="/landing/card-photo.jpg" alt="" width={321} height={161} />
                  <p className="lp-mockup-title">Family account</p>
                  <p className="lp-mockup-meta">
                    <span>3 adults</span>
                    <Image className="lp-mockup-divider" src="/landing/divider.svg" alt="" width={16} height={1} />
                    <span>2 dependents</span>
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
                    5 people in your family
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
                  <p className="lp-mockup-status-label">Ongoing</p>
                  <p className="lp-mockup-status-title">Concierge request</p>
                  <p className="lp-mockup-progress-text">
                    <span>40%</span> completed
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
                Working alongside
              </h2>
              <ul className="lp-partner-list">
                {PARTNER_TYPES.map((partner, index) => (
                  <li key={partner} className={index === 1 ? "is-featured" : undefined}>
                    {partner}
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
                  Community becomes stronger when care is organized.
                  <br className="lp-cta-break" /> Join a network that looks out for one another.
                </h2>
                <div className="lp-cta-actions">
                  <Link href="/register" className="lp-btn-gradient">
                    Join DCA
                  </Link>
                  <Link href="/login" className="lp-btn-white">
                    I already have an account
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
              Diaspora Care Alliance. Support that follows you, wherever life takes you.
            </p>
          </div>
          <nav className="lp-footer-cols" aria-label="Footer">
            <div>
              <h2 className="lp-footer-heading">Membership</h2>
              <ul>
                <li>
                  <a href="#benefits">Benefits</a>
                </li>
                <li>
                  <a href="#how-it-works">How it works</a>
                </li>
                <li>
                  <Link href="/register">Join DCA</Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="lp-footer-heading">Community</h2>
              <ul>
                <li>
                  <a href="#community">Where we are</a>
                </li>
                <li>
                  <a href="#promise">Our promise</a>
                </li>
                <li>
                  <a href="#partners">Partners</a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="lp-footer-heading">Members</h2>
              <ul>
                <li>
                  <Link href="/login">Sign in</Link>
                </li>
                <li>
                  <Link href="/register">Create account</Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <p className="lp-footer-copy">&copy; {year} Diaspora Care Alliance. All rights reserved.</p>
      </footer>
    </div>
  );
}
