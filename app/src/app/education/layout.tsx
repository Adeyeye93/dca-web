"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/app/AppShell";
import { ButtonLink } from "@/components/app/Button";
import { DcaMark } from "@/components/DcaMark";
import "@/styles/app-fonts.css";

/**
 * The resource library is public. Signed-in members see it inside the
 * app's sidebar layout; everyone else gets the same pages under a plain top
 * bar with a way to sign in or join.
 */
export default function EducationLayout({ children }: { children: ReactNode }) {
  const { status } = useAuth();

  // Wait for the silent sign-in check so a member doesn't see the page jump
  // into the sidebar layout a moment after it loads.
  if (status === "loading") {
    return null;
  }

  if (status === "authenticated") {
    return <AppShell>{children}</AppShell>;
  }

  return (
    <div className="min-h-screen bg-white font-app text-ink">
      <header className="flex h-[72px] items-center justify-between gap-4 border-b border-line px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-3">
          <DcaMark size={28} />
          <span className="text-xl font-medium leading-[1.4]">DCA</span>
        </Link>
        <div className="flex items-center gap-3">
          <ButtonLink href="/login" variant="secondary">
            Sign in
          </ButtonLink>
          <ButtonLink href="/register">Join DCA</ButtonLink>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
