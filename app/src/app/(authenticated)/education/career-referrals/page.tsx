"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import {
  listCareerReferrals,
  CAREER_REFERRAL_CATEGORY_LABELS,
  type CareerReferral,
  type CareerReferralCategory,
} from "@/lib/api/immigrantEducation";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Tag } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { NoteCard, NoteGrid, toneForCategory } from "@/components/app/NoteCard";

const CATEGORIES = Object.keys(CAREER_REFERRAL_CATEGORY_LABELS) as CareerReferralCategory[];
const CONTACT_LINK = "inline-flex items-center gap-1.5 font-medium text-ink underline underline-offset-2";

function websiteHref(url: string): string {
  return /^https?:\/\//.test(url) ? url : `https://${url}`;
}

export default function CareerReferralsPage() {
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
          setError(isApiError(caught) ? describeApiError(caught) : "Couldn't load career referrals.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <PageHeader
        title="Career referrals"
        description="Trusted providers for credential evaluation, licensing, job search, and training."
      />
      <PageBody>
        {error ? (
          <FormError message={error} />
        ) : referrals === null ? (
          <LoadingBlock />
        ) : referrals.length === 0 ? (
          <p className="text-sm text-muted">No referrals available right now.</p>
        ) : (
          <NoteGrid>
            {referrals.map((referral) => {
              const provider = referral.provider;
              const hasContact = provider.contact_email || provider.contact_phone || provider.website;
              return (
                <NoteCard
                  key={referral.id}
                  tags={
                    <Tag tone={toneForCategory(referral.category, CATEGORIES)}>
                      {CAREER_REFERRAL_CATEGORY_LABELS[referral.category]}
                    </Tag>
                  }
                  title={provider.name}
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
                            Website
                            <ArrowUpRight size={14} aria-hidden="true" />
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        )}
                      </div>
                    ) : undefined
                  }
                >
                  {provider.description && <p>{provider.description}</p>}
                  {provider.contact_name && <p className="text-ink">Contact: {provider.contact_name}</p>}
                  {provider.notes && <p className="text-xs">{provider.notes}</p>}
                </NoteCard>
              );
            })}
          </NoteGrid>
        )}
      </PageBody>
    </>
  );
}
