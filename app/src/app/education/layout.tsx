"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/app/AppShell";

/**
 * The resource library is public. Signed-in members see it inside the
 * app's sidebar layout; everyone else sees the plain page.
 */
export default function EducationLayout({ children }: { children: ReactNode }) {
  const { status } = useAuth();

  // Wait for the silent sign-in check so a member doesn't see the page jump
  // into the sidebar layout a moment after it loads.
  if (status === "loading") {
    return null;
  }

  return status === "authenticated" ? <AppShell>{children}</AppShell> : <main>{children}</main>;
}
