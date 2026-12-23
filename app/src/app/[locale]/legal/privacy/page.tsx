import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalDocument, legalMetadata } from "@/components/legal/LegalDocument";
import { asLocale } from "@/i18n/routing";

export function generateMetadata({ params }: PageProps<"/[locale]/legal/privacy">): Promise<Metadata> {
  return legalMetadata(params, "privacy");
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/legal/privacy">) {
  setRequestLocale(asLocale((await params).locale));
  return <LegalDocument kind="privacy" />;
}
