"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { HeartHandshake, IdCard, Plane, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getDashboard, type DashboardResponse } from "@/lib/api/dashboard";
import {
  getUnreadMessageCount,
  listDependents,
  listFamilyMembers,
  type Dependent,
  type FamilySponsorship,
} from "@/lib/api/family";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card, StatCard } from "@/components/app/Card";
import { Button, ButtonLink } from "@/components/app/Button";
import { Notice } from "@/components/app/Notice";
import { useLocale, useTranslations } from "next-intl";
import { useLabels } from "@/i18n/useLabels";
import { ComingSoonCard } from "@/components/dashboard/ComingSoonCard";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { DateOfBirthPrompt } from "@/components/dashboard/DateOfBirthPrompt";
import { FeedSection } from "@/components/dashboard/FeedSection";
import { MembershipCard } from "@/components/dashboard/MembershipCard";
import { NewRequestMenu } from "@/components/dashboard/NewRequestMenu";
import { OrganizationsSection } from "@/components/dashboard/OrganizationsSection";
import { RecentRequestsCard } from "@/components/dashboard/RecentRequestsCard";
import { SponsorMessagesCard } from "@/components/dashboard/SponsorMessagesCard";
import { useRouter } from "@/i18n/navigation";

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

/** "Ada", "Ada and Ben", "Ada, Ben and Chi", in the member's language. */
function formatNames(names: string[], locale: string): string {
  return new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(names);
}

function DashboardContent() {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const labels = useLabels();
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Captured once at mount (not derived on every render) so it survives the
  // URL cleanup below, which removes the query param that triggered it.
  const [joinNotice] = useState<{ kind: "success" } | { kind: "error" } | null>(() => {
    if (searchParams.get("joined")) return { kind: "success" };
    if (searchParams.get("joinError")) return { kind: "error" };
    return null;
  });

  useEffect(() => {
    if (searchParams.get("joined") || searchParams.get("joinError")) {
      router.replace("/dashboard");
    }
  }, [searchParams, router]);

  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const [familyMembers, setFamilyMembers] = useState<FamilySponsorship[] | null>(null);
  const [dependents, setDependents] = useState<Dependent[] | null>(null);
  const [unreadBySponsorship, setUnreadBySponsorship] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setLoading(true);
      setLoadError(null);
      try {
        const result = await getDashboard();
        if (!cancelled) setData(result);
      } catch (caught) {
        if (!cancelled) {
          setLoadError(
            isApiError(caught) ? describeApiError(caught) : t("loadError")
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, t]);

  // The family figures (and the turned-18 notice) come from the same calls
  // the family page makes. Any member can have a family, so these always run.
  useEffect(() => {
    let cancelled = false;
    listFamilyMembers()
      .then((members) => {
        if (!cancelled) setFamilyMembers(members);
      })
      .catch(() => {
        // The family card just shows a dash; the family page reports the error.
      });
    listDependents()
      .then((result) => {
        if (!cancelled) setDependents(result);
      })
      .catch(() => {});
    // Side-effect-free (unlike opening a thread, which marks it read), so
    // it's safe to call just for the sponsor card's badge.
    getUnreadMessageCount()
      .then((result) => {
        if (cancelled) return;
        const bySponsorship: Record<string, number> = {};
        for (const row of result.by_sponsorship) bySponsorship[row.sponsorship_id] = row.unread_count;
        setUnreadBySponsorship(bySponsorship);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (loadError || !data) {
    return (
      <>
        <PageHeader title={t("title")} />
        <PageBody>
          <Card>
            <p className="text-sm text-ink" role="alert">
              {loadError ?? t("loadError")}
            </p>
            <div>
              <Button onClick={() => setReloadKey((key) => key + 1)}>{t("tryAgain")}</Button>
            </div>
          </Card>
        </PageBody>
      </>
    );
  }

  const account = data.member.account;
  const familyCount = familyMembers && dependents ? familyMembers.length + dependents.length : null;
  const turnedEighteen = dependents?.filter((dependent) => dependent.turned_18) ?? [];

  return (
    <>
      <PageHeader title={t("title")} actions={<NewRequestMenu />} />
      <PageBody>
        {joinNotice?.kind === "success" && (
          <Notice tone="green" role="status">
            {t("joined")}
          </Notice>
        )}
        {joinNotice?.kind === "error" && (
          <Notice tone="red" role="alert">
            {t("joinError")}
          </Notice>
        )}
        {user && user.role === "member" && user.date_of_birth === null && <DateOfBirthPrompt />}
        {turnedEighteen.length > 0 && (
          <Notice
            tone="orange"
            action={
              <ButtonLink href="/family" variant="secondary">
                {t("reviewFamily")}
              </ButtonLink>
            }
          >
            {t("turnedEighteen", {
              names: formatNames(turnedEighteen.map((dependent) => dependent.first_name), locale),
              count: turnedEighteen.length,
            })}
          </Notice>
        )}

        <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
          <StatCard
            icon={IdCard}
            label={t("stats.membership")}
            value={account ? labels.accountStatus(account.status) : t("stats.pendingSetup")}
          />
          <StatCard
            icon={HeartHandshake}
            label={t("stats.humanitarian")}
            value={t("stats.open", { count: data.humanitarian_requests.open_count })}
            href="/humanitarian"
          />
          <StatCard
            icon={Plane}
            label={t("stats.repatriation")}
            value={t("stats.open", { count: data.repatriation_requests.open_count })}
            href="/repatriation"
          />
          <StatCard
            icon={Users}
            label={t("stats.family")}
            value={familyCount === null ? "—" : t("stats.people", { count: familyCount })}
            href="/family"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[264px_minmax(0,1fr)]">
          <FeedSection
            id="notifications"
            title={t("feed.notifications")}
            recent={data.notifications.recent}
            emptyMessage={t("feed.caughtUp")}
          />
          <RecentRequestsCard
            humanitarian={data.humanitarian_requests.recent}
            repatriation={data.repatriation_requests.recent}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_264px]">
          <OrganizationsSection organizations={data.organizations} />
          <FeedSection
            id="advocacy"
            title={t("feed.advocacy")}
            recent={data.advocacy_notifications.recent}
            emptyMessage={t("feed.noAdvocacy")}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_264px]">
          <div className="flex min-w-0 flex-col gap-6">
            <MembershipCard account={account} />
            {data.member.sponsorship && (
              <SponsorMessagesCard
                sponsorshipId={data.member.sponsorship.id}
                sponsor={data.member.sponsorship.sponsor}
                unreadCount={unreadBySponsorship[data.member.sponsorship.id] ?? 0}
              />
            )}
          </div>
          <ComingSoonCard />
        </div>
      </PageBody>
    </>
  );
}
