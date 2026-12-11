"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Fraunces, Public_Sans } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { useReveal } from "@/hooks/useReveal";
import "./landing.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

/** Smooth-scrolls to an in-page anchor and shifts focus to it for keyboard/screen-reader users. */
function handleHashLinkClick(event: ReactMouseEvent<HTMLAnchorElement>) {
  const href = event.currentTarget.getAttribute("href");
  if (!href || !href.startsWith("#")) return;

  const target = document.getElementById(href.slice(1));
  if (!target) return;

  event.preventDefault();
  target.scrollIntoView({ behavior: "smooth", block: "start" });

  const hadTabIndex = target.hasAttribute("tabindex");
  if (!hadTabIndex) {
    target.setAttribute("tabindex", "-1");
  }
  target.focus({ preventScroll: true });
  if (!hadTabIndex) {
    const handleBlur = () => {
      target.removeAttribute("tabindex");
      target.removeEventListener("blur", handleBlur);
    };
    target.addEventListener("blur", handleBlur);
  }
}

export default function Home() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/dashboard");
    }
  }, [status, router]);

  const [isNavOpen, setIsNavOpen] = useState(false);
  const navMenuRef = useRef<HTMLUListElement | null>(null);
  const navToggleRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isNavOpen) return;

    function handleOutsideClick(event: globalThis.MouseEvent) {
      const target = event.target as Node;
      if (
        navMenuRef.current?.contains(target) ||
        navToggleRef.current?.contains(target)
      )
        return;
      setIsNavOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsNavOpen(false);
        navToggleRef.current?.focus();
      }
    }

    document.addEventListener("click", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isNavOpen]);

  const [missionRef, missionClassName] = useReveal<HTMLDivElement>();
  const [communityHeaderRef, communityHeaderClassName] =
    useReveal<HTMLDivElement>();
  const [threadMapRef, threadMapClassName] = useReveal<SVGSVGElement>();
  const [threadNoteRef, threadNoteClassName] =
    useReveal<HTMLParagraphElement>();
  const [benefitsHeaderRef, benefitsHeaderClassName] =
    useReveal<HTMLDivElement>();
  const [benefitsListRef, benefitsListClassName] = useReveal<HTMLDivElement>();
  const [closingCtaRef, closingCtaClassName] = useReveal<HTMLDivElement>();

  if (status === "authenticated") {
    return null;
  }

  return (
    <div className={`dca-landing ${fraunces.variable} ${publicSans.variable}`}>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="site-header">
        <nav className="nav container" aria-label="Primary">
          <Link className="nav-brand" href="/">
            <svg
              className="nav-brand-mark"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle
                cx="20"
                cy="20"
                r="17"
                stroke="#14333A"
                strokeWidth="1.5"
              />
              <ellipse
                cx="20"
                cy="20"
                rx="7.5"
                ry="17"
                stroke="#14333A"
                strokeWidth="1.1"
                opacity="0.6"
              />
              <line
                x1="3"
                y1="20"
                x2="37"
                y2="20"
                stroke="#14333A"
                strokeWidth="1.1"
                opacity="0.6"
              />
              <path
                d="M14 13C18 17 22 23 27 27"
                stroke="#C0823F"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeDasharray="1 3.2"
              />
              <circle cx="14" cy="13" r="2" fill="#C0823F" />
              <circle cx="27" cy="27" r="2" fill="#C0823F" />
            </svg>
            <span className="nav-brand-text">Diaspora Care Alliance</span>
          </Link>

          <button
            ref={navToggleRef}
            className="nav-toggle"
            type="button"
            aria-expanded={isNavOpen}
            aria-controls="nav-menu"
            onClick={() => setIsNavOpen((open) => !open)}
          >
            <span className="visually-hidden">Menu</span>
            <span className="nav-toggle-bar" aria-hidden="true"></span>
            <span className="nav-toggle-bar" aria-hidden="true"></span>
            <span className="nav-toggle-bar" aria-hidden="true"></span>
          </button>

          <ul
            ref={navMenuRef}
            className={`nav-menu ${isNavOpen ? "is-open" : ""}`}
            id="nav-menu"
          >
            <li>
              <a
                className="nav-link"
                href="/about"
                onClick={() => setIsNavOpen(false)}
              >
                About
              </a>
            </li>
            <li>
              <a
                className="nav-link"
                href="/membership"
                onClick={() => setIsNavOpen(false)}
              >
                Membership
              </a>
            </li>
            <li>
              <a
                className="nav-link"
                href="#benefits"
                onClick={(event) => {
                  handleHashLinkClick(event);
                  setIsNavOpen(false);
                }}
              >
                Member Benefits
              </a>
            </li>
            <li>
              <a
                className="nav-link"
                href="/login"
                onClick={() => setIsNavOpen(false)}
              >
                Sign in
              </a>
            </li>
            <li>
              <a
                className="btn btn-outline"
                href="/register"
                onClick={() => setIsNavOpen(false)}
              >
                Join DCA
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <main id="main-content">
        <section className="hero">
          <div className="container hero-inner">
            <div className="hero-copy">
              <h1>Wherever life takes us, we remain connected</h1>
              <p>
                DCA brings diaspora members together — with each other, with the
                communities they&apos;ve joined, and with the families and
                homelands they continue to support.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="/register">
                  Join DCA
                </a>
                <a
                  className="btn btn-secondary"
                  href="#benefits"
                  onClick={handleHashLinkClick}
                >
                  Explore member benefits
                </a>
              </div>
            </div>

            <svg
              className="hero-graphic"
              viewBox="0 0 480 420"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Illustration of a globe with a dashed path connecting a departure point to a home point, representing a member's ongoing connection across distance"
            >
              {/* the globe: same circle + meridian + equator construction as the header mark, scaled up */}
              <circle
                cx="238"
                cy="202"
                r="190"
                stroke="#F3EFE6"
                strokeWidth="1.3"
                opacity="0.45"
              />
              <ellipse
                cx="238"
                cy="202"
                rx="150"
                ry="190"
                stroke="#F3EFE6"
                strokeWidth="1"
                opacity="0.16"
              />
              <ellipse
                cx="238"
                cy="202"
                rx="80"
                ry="190"
                stroke="#F3EFE6"
                strokeWidth="1"
                opacity="0.26"
              />
              <line
                x1="48"
                y1="202"
                x2="428"
                y2="202"
                stroke="#F3EFE6"
                strokeWidth="1"
                opacity="0.28"
              />

              {/* the journey: one path, not a scatter — mirrors the thread-map further down the page */}
              <path
                d="M92 300 C 150 230, 190 150, 230 130 S 340 90, 392 96"
                stroke="#F3EFE6"
                strokeWidth="1.4"
                strokeDasharray="4 6"
                opacity="0.55"
              />

              {/* waypoints along the path */}
              <circle cx="196" cy="176" r="3" fill="#F3EFE6" opacity="0.6" />
              <circle cx="300" cy="104" r="3" fill="#F3EFE6" opacity="0.6" />

              {/* departure: where a member lives now */}
              <circle
                cx="92"
                cy="300"
                r="15"
                stroke="#C0823F"
                strokeWidth="1"
                opacity="0.45"
              />
              <circle cx="92" cy="300" r="5" fill="#C0823F" />

              {/* home: the place and people a member stays connected to */}
              <circle
                cx="392"
                cy="96"
                r="19"
                stroke="#C0823F"
                strokeWidth="1"
                opacity="0.45"
              />
              <circle cx="392" cy="96" r="7" fill="#C0823F" />
            </svg>
          </div>
        </section>

        <section className="section">
          <div
            ref={missionRef}
            className={`container mission-grid ${missionClassName}`}
          >
            <p className="mission-lede">
              Migration changes where we live. It doesn&apos;t change who
              we&apos;re responsible to.
            </p>
            <div className="mission-body">
              <p>
                The people and places that shaped us don&apos;t stop needing us
                when we cross a border. DCA exists to hold that continuity —
                bringing humanitarian support, immigrant education, advocacy,
                concierge assistance, repatriation support, and family
                solidarity together into one international community.
              </p>
              <p>
                One membership. One network. Support that follows you, and a way
                to keep supporting the people you left behind.
              </p>
            </div>
          </div>
        </section>

        <section className="section section-dark thread-section">
          <div className="container">
            <div
              ref={communityHeaderRef}
              className={`section-header ${communityHeaderClassName}`}
            >
              <h2>A community that travels with you</h2>
              <p>
                DCA members are part of a network built through partnerships
                with community organizations, service providers, and
                humanitarian organizations across the places our members call
                home.
              </p>
            </div>

            <svg
              ref={threadMapRef}
              className={`thread-map ${threadMapClassName}`}
              viewBox="0 0 1000 300"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Map-style diagram showing Diaspora Care Alliance's connected regions: United States, Canada, United Kingdom, Europe, Australia, Japan, and members' countries of origin"
            >
              <path
                className="thread-line"
                d="M90 150 C 200 90, 260 210, 360 150 S 520 90, 600 150 S 760 210, 850 140"
              />

              <g>
                <circle className="thread-node-ring" cx="90" cy="150" r="16" />
                <circle className="thread-node" cx="90" cy="150" r="4" />
                <text x="90" y="185" textAnchor="middle">
                  United States
                </text>
              </g>
              <g>
                <circle className="thread-node-ring" cx="230" cy="118" r="16" />
                <circle className="thread-node" cx="230" cy="118" r="4" />
                <text x="230" y="153" textAnchor="middle">
                  Canada
                </text>
              </g>
              <g>
                <circle className="thread-node-ring" cx="360" cy="150" r="16" />
                <circle className="thread-node" cx="360" cy="150" r="4" />
                <text x="360" y="185" textAnchor="middle">
                  United Kingdom
                </text>
              </g>
              <g>
                <circle className="thread-node-ring" cx="500" cy="112" r="16" />
                <circle className="thread-node" cx="500" cy="112" r="4" />
                <text x="500" y="90" textAnchor="middle">
                  Europe
                </text>
              </g>
              <g>
                <circle className="thread-node-ring" cx="640" cy="150" r="16" />
                <circle className="thread-node" cx="640" cy="150" r="4" />
                <text x="640" y="185" textAnchor="middle">
                  Australia
                </text>
              </g>
              <g>
                <circle className="thread-node-ring" cx="760" cy="112" r="16" />
                <circle className="thread-node" cx="760" cy="112" r="4" />
                <text x="760" y="90" textAnchor="middle">
                  Japan
                </text>
              </g>
              <g>
                <circle className="thread-node-ring" cx="880" cy="150" r="16" />
                <circle className="thread-node" cx="880" cy="150" r="4" />
                <text x="880" y="185" textAnchor="middle">
                  Countries of origin
                </text>
              </g>
            </svg>

            <p
              ref={threadNoteRef}
              className={`thread-note ${threadNoteClassName}`}
            >
              However far the distance, DCA keeps the thread between members and
              home intact — coordinating real people and organizations on both
              ends, not just information.
            </p>
          </div>
        </section>

        <section className="section" id="benefits">
          <div className="container">
            <div
              ref={benefitsHeaderRef}
              className={`section-header ${benefitsHeaderClassName}`}
            >
              <h2>What membership includes</h2>
              <p>
                Every DCA membership brings together the support diaspora
                communities ask for most — in one place, under one network.
              </p>
            </div>

            <div
              ref={benefitsListRef}
              className={`benefits-list ${benefitsListClassName}`}
            >
              <div className="benefit-item">
                <span className="benefit-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2 4.8 5.6 4.2 8 3.8 10.3 5 12 7.5 13.7 5 16 3.8 18.4 4.2 22 4.8 23.6 8.4 22 11.7 19.5 16.4 12 21 12 21z" />
                  </svg>
                </span>
                <div className="benefit-text">
                  <h3>Humanitarian support</h3>
                  <p>
                    Direct assistance and case coordination for members facing
                    emergencies, loss, or hardship.
                  </p>
                </div>
              </div>

              <div className="benefit-item">
                <span className="benefit-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path d="M3 12l9-9 9 9M5 10v10h14V10" />
                  </svg>
                </span>
                <div className="benefit-text">
                  <h3>Repatriation assistance</h3>
                  <p>
                    Guidance and logistical support for members and families
                    returning home, including in difficult circumstances.
                  </p>
                </div>
              </div>

              <div className="benefit-item">
                <span className="benefit-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path d="M4 4h16v14H8l-4 4V4z" />
                  </svg>
                </span>
                <div className="benefit-text">
                  <h3>Concierge services</h3>
                  <p>
                    A personal point of contact for members navigating
                    unfamiliar systems, paperwork, or day-to-day needs.
                  </p>
                </div>
              </div>

              <div className="benefit-item">
                <span className="benefit-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path d="M2 9l10-5 10 5-10 5-10-5zm4 2.5V17c0 1.5 3 3 6 3s6-1.5 6-3v-5.5" />
                  </svg>
                </span>
                <div className="benefit-text">
                  <h3>Immigrant education</h3>
                  <p>
                    Practical courses and resources on settling in,
                    understanding local systems, and building a new life.
                  </p>
                </div>
              </div>

              <div className="benefit-item">
                <span className="benefit-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path d="M3 21h18M6 21V9l6-4 6 4v12M10 21v-6h4v6" />
                  </svg>
                </span>
                <div className="benefit-text">
                  <h3>Career &amp; resettlement support</h3>
                  <p>
                    Employment guidance and resettlement resources for members
                    rebuilding their footing in a new place.
                  </p>
                </div>
              </div>

              <div className="benefit-item">
                <span className="benefit-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <circle cx="9" cy="8" r="3" />
                    <circle cx="17" cy="9" r="2.5" />
                    <path d="M2 20c0-3.3 3.1-6 7-6s7 2.7 7 6M15 14.5c2.8.2 5 2 5 5.5" />
                  </svg>
                </span>
                <div className="benefit-text">
                  <h3>Advocacy &amp; community connections</h3>
                  <p>
                    A collective voice on issues affecting diaspora communities,
                    and real connection to others living the same experience.
                  </p>
                </div>
              </div>

              <div className="benefit-item">
                <span className="benefit-icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2 4.8 5.6 4.2 8 3.8 10.3 5 12 7.5 13.7 5 16 3.8 18.4 4.2 22 4.8 23.6 8.4 22 11.7 19.5 16.4 12 21 12 21z" />
                    <path d="M9 12h6M12 9v6" />
                  </svg>
                </span>
                <div className="benefit-text">
                  <h3>Life Solidarity Program</h3>
                  <p>
                    A standing support network members and their families can
                    rely on through life&apos;s major milestones and losses.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section section-dark">
          <div
            ref={closingCtaRef}
            className={`container closing-cta ${closingCtaClassName}`}
          >
            <h2>Community becomes stronger when care is organized</h2>
            <p>
              DCA gives diaspora communities a structure to look out for one
              another — wherever members are, and wherever home still is.
            </p>
            <a className="btn btn-primary" href="/register">
              Join our global community
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <span className="footer-brand-text">Diaspora Care Alliance</span>
            <p>
              Connecting diaspora communities with humanitarian support,
              education, and each other — wherever life takes them.
            </p>
            <div className="footer-social" aria-label="Social media links">
              <a href="#" aria-label="DCA on Facebook">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M14 9h3V6h-3c-1.7 0-3 1.3-3 3v2H9v3h2v6h3v-6h3l1-3h-4V9c0-.6.4-1 1-1z" />
                </svg>
              </a>
              <a href="#" aria-label="DCA on Instagram">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <rect x="3" y="3" width="18" height="18" rx="4" />
                  <circle cx="12" cy="12" r="3.5" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="0.8"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>
              <a href="#" aria-label="DCA on LinkedIn">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M7 10v7M7 7v.01M11 17v-4.5c0-1.4 1-2.5 2.5-2.5S16 11.1 16 12.5V17" />
                </svg>
              </a>
            </div>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              <h4>Organization</h4>
              <ul>
                <li>
                  <a href="/about">About</a>
                </li>
                <li>
                  <a href="/membership">Membership</a>
                </li>
                <li>
                  <a href="#benefits" onClick={handleHashLinkClick}>
                    Member Benefits
                  </a>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Programs</h4>
              <ul>
                <li>
                  <a href="/programs/humanitarian-support">
                    Humanitarian Support
                  </a>
                </li>
                <li>
                  <a href="/programs/repatriation">Repatriation Assistance</a>
                </li>
                <li>
                  <a href="/programs/life-solidarity">
                    Life Solidarity Program
                  </a>
                </li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Support</h4>
              <ul>
                <li>
                  <a href="/faq">FAQ</a>
                </li>
                <li>
                  <a href="/contact">Contact</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="container footer-bottom">
          <p>© 2026 Diaspora Care Alliance. All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
