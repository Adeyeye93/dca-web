"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { FamilyAccountSection } from "@/components/dashboard/FamilyAccountSection";
import {
  getUnreadMessageCount,
  listDependents,
  listFamilyMembers,
  type Dependent,
  type FamilySponsorship,
} from "@/lib/api/family";
import { describeApiError, isApiError } from "@/lib/api/errors";

/**
 * Everyone on the member's family: adults with their own login, and
 * children as dependents. Any member can add a first family entry (that's
 * what makes their account a Family account), so this page is for everyone.
 */
export default function FamilyPage() {
  const t = useTranslations("Family");
  const [members, setMembers] = useState<FamilySponsorship[] | null>(null);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [dependents, setDependents] = useState<Dependent[] | null>(null);
  const [dependentsError, setDependentsError] = useState<string | null>(null);
  const [unreadBySponsorship, setUnreadBySponsorship] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;
    listFamilyMembers()
      .then((result) => {
        if (!cancelled) setMembers(result);
      })
      .catch((caught) => {
        if (!cancelled) setMembersError(isApiError(caught) ? describeApiError(caught) : t("loadMembersError"));
      });
    // Sponsor-only server-side, so it's simply empty for everyone else.
    listDependents()
      .then((result) => {
        if (!cancelled) setDependents(result);
      })
      .catch((caught) => {
        if (!cancelled) setDependentsError(isApiError(caught) ? describeApiError(caught) : t("loadDependentsError"));
      });
    // Side-effect-free (unlike opening a thread, which marks it read), so
    // it's safe to call just for the badges.
    getUnreadMessageCount()
      .then((result) => {
        if (cancelled) return;
        const bySponsorship: Record<string, number> = {};
        for (const row of result.by_sponsorship) bySponsorship[row.sponsorship_id] = row.unread_count;
        setUnreadBySponsorship(bySponsorship);
      })
      .catch(() => {
        // Non-critical: the badges just stay at zero.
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
        <FamilyAccountSection
          members={members}
          membersError={membersError}
          dependents={dependents}
          dependentsError={dependentsError}
          unreadBySponsorship={unreadBySponsorship}
        />
      </PageBody>
    </>
  );
}
