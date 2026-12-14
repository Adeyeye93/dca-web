"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { DcaMark } from "@/components/DcaMark";

const SECTION_LINKS = [
  { href: "#benefits", label: "Benefits" },
  { href: "#community", label: "Where we are" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#promise", label: "Our promise" },
];

export function LandingNav() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);

  // On small screens the links sit in a drop-down panel. Close it on an
  // outside click or Escape, and hand focus back to the toggle on Escape.
  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || toggleRef.current?.contains(target)) return;
      setIsOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("click", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    <header className="lp-header">
      <nav className="lp-container lp-nav" aria-label="Primary">
        <Link href="/" className="lp-brand" aria-label="Diaspora Care Alliance home">
          <DcaMark size={36} />
          <span className="lp-brand-text">Diaspora Care Alliance</span>
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className="lp-nav-toggle"
          aria-expanded={isOpen}
          aria-controls="lp-nav-menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          <span className="lp-visually-hidden">Menu</span>
        </button>

        <div ref={menuRef} id="lp-nav-menu" className={`lp-nav-menu${isOpen ? " is-open" : ""}`}>
          <ul className="lp-nav-links">
            {SECTION_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="lp-nav-link" onClick={close}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="lp-nav-actions">
            <Link href="/login" className="lp-nav-link" onClick={close}>
              Login
            </Link>
            <Link href="/register" className="lp-nav-signup" onClick={close}>
              Sign up
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
