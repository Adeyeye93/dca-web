import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalDocument, legalMetadata } from "@/components/legal/LegalDocument";
import { asLocale } from "@/i18n/routing";

export function generateMetadata({ params }: PageProps<"/[locale]/legal/terms">): Promise<Metadata> {
  return legalMetadata(params, "terms");
}

export default async function TermsPage({ params }: PageProps<"/[locale]/legal/terms">) {
  setRequestLocale(asLocale((await params).locale));
  return <LegalDocument kind="terms" />;
}
