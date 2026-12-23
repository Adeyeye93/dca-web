"use client";

import { useEffect, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/app/AppShell";
import { PolicyAcceptanceScreen } from "@/components/auth/PolicyAcceptanceScreen";
import { useRouter } from "@/i18n/navigation";

export default function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const t = useTranslations("Common");
  const { status, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white font-app">
        <p className="text-sm text-muted" role="status">
          {t("loading")}
        </p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  // Nothing in the app until they've accepted the current Terms and Privacy
  // Policy. The backend doesn't block its API, so this is the only gate.
  if (user?.policy_acceptance_required) {
    return <PolicyAcceptanceScreen />;
  }

  return <AppShell>{children}</AppShell>;
}
