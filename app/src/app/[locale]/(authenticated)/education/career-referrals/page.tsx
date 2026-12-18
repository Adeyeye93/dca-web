"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import {
  listCareerReferrals,
  CAREER_REFERRAL_CATEGORIES,
  type CareerReferral,
} from "@/lib/api/immigrantEducation";
import { useLabels } from "@/i18n/useLabels";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Tag } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { NoteCard, NoteGrid, toneForCategory } from "@/components/app/NoteCard";

const CONTACT_LINK = "inline-flex items-center gap-1.5 font-medium text-ink underline underline-offset-2";

function websiteHref(url: string): string {
  return /^https?:\/\//.test(url) ? url : `https://${url}`;
}

export default function CareerReferralsPage() {
  const t = useTranslations("Education.referrals");
  const tCommon = useTranslations("Common");
  const labels = useLabels();
  const [referrals, setReferrals] = useState<CareerReferral[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listCareerReferrals()
      .then((data) => {
        if (!cancelled) setReferrals(data.results);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(isApiError(caught) ? describeApiError(caught) : t("loadError"));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("description")}
      />
      <PageBody>
        {error ? (
          <FormError message={error} />
        ) : referrals === null ? (
          <LoadingBlock />
        ) : referrals.length === 0 ? (
          <p className="text-sm text-muted">{t("empty")}</p>
        ) : (
          <NoteGrid>
            {referrals.map((referral) => {
              const provider = referral.provider;
              const hasContact = provider.contact_email || provider.contact_phone || provider.website;
              return (
                <NoteCard
                  key={referral.id}
                  tags={
                    <Tag tone={toneForCategory(referral.category, CAREER_REFERRAL_CATEGORIES)}>
                      {labels.careerCategory(referral.category)}
                    </Tag>
                  }
                  title={<bdi>{provider.name}</bdi>}
                  footer={
                    hasContact ? (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        {provider.contact_email && (
                          <a href={`mailto:${provider.contact_email}`} className={CONTACT_LINK}>
                            <Mail size={14} aria-hidden="true" />
                            {provider.contact_email}
                          </a>
                        )}
                        {provider.contact_phone && (
                          <a href={`tel:${provider.contact_phone}`} className={CONTACT_LINK}>
                            <Phone size={14} aria-hidden="true" />
                            {provider.contact_phone}
                          </a>
                        )}
                        {provider.website && (
                          <a href={websiteHref(provider.website)} target="_blank" rel="noreferrer" className={CONTACT_LINK}>
                            {t("website")}
                            <ArrowUpRight size={14} className="rtl:-scale-x-100" aria-hidden="true" />
                            <span className="sr-only"> {tCommon("opensInNewTab")}</span>
                          </a>
                        )}
                      </div>
                    ) : undefined
                  }
                >
                  {provider.description && <p dir="auto">{provider.description}</p>}
                  {provider.contact_name && <p className="text-ink">{t("contact", { name: provider.contact_name })}</p>}
                  {provider.notes && <p dir="auto" className="text-xs">{provider.notes}</p>}
                </NoteCard>
              );
            })}
          </NoteGrid>
        )}
      </PageBody>
    </>
  );
}
