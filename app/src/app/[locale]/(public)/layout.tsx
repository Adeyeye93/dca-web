"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "@/i18n/navigation";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <PublicLayoutGuard>{children}</PublicLayoutGuard>
    </Suspense>
  );
}

function PublicLayoutGuard({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasJoinCode = Boolean(searchParams.get("join"));

  useEffect(() => {
    // With a join code present, the login/register page itself owns
    // navigation — it enrolls first, then redirects. This blanket
    // redirect-away-once-authenticated would otherwise race that and win,
    // landing the user on a bare /dashboard before enrollment finishes.
    if (status === "authenticated" && !hasJoinCode) {
      router.replace("/dashboard");
    }
  }, [status, hasJoinCode, router]);

  if (status === "authenticated" && !hasJoinCode) {
    return null;
  }

  return <>{children}</>;
}
