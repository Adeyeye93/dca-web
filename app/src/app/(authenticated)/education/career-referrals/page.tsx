"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  listCareerReferrals,
  CAREER_REFERRAL_CATEGORY_LABELS,
  type CareerReferral,
} from "@/lib/api/immigrantEducation";
import { describeApiError, isApiError } from "@/lib/api/errors";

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
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-8">
      <Link href="/dashboard" className="text-sm text-zinc-500 underline underline-offset-2">
        ← Dashboard
      </Link>

      <div>
        <h1 className="text-lg font-medium">Career &amp; resettlement referrals</h1>
        <p className="text-sm text-zinc-600">
          Trusted providers for credential evaluation, licensing, job search, and training.
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {referrals && referrals.length === 0 && (
        <p className="text-sm text-zinc-500">No referrals available right now.</p>
      )}

      {referrals && referrals.length > 0 && (
        <ul className="flex flex-col gap-3">
          {referrals.map((referral) => {
            const provider = referral.provider;
            return (
              <li key={referral.id} className="rounded border border-zinc-200 px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium">{provider.name}</p>
                  <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                    {CAREER_REFERRAL_CATEGORY_LABELS[referral.category]}
                  </span>
                </div>

                {provider.description && (
                  <p className="mt-2 text-sm text-zinc-700">{provider.description}</p>
                )}

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  {provider.contact_name && (
                    <span className="text-zinc-500">{provider.contact_name}</span>
                  )}
                  {provider.contact_email && (
                    <a
                      href={`mailto:${provider.contact_email}`}
                      className="font-medium underline underline-offset-2"
                      style={{ color: "#A06A30" }}
                    >
                      {provider.contact_email}
                    </a>
                  )}
                  {provider.contact_phone && (
                    <a
                      href={`tel:${provider.contact_phone}`}
                      className="font-medium underline underline-offset-2"
                      style={{ color: "#A06A30" }}
                    >
                      {provider.contact_phone}
                    </a>
                  )}
                  {provider.website && (
                    <a
                      href={websiteHref(provider.website)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium underline underline-offset-2"
                      style={{ color: "#A06A30" }}
                    >
                      Website ↗
                    </a>
                  )}
                </div>

                {provider.notes && (
                  <p className="mt-2 text-xs text-zinc-500">{provider.notes}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
