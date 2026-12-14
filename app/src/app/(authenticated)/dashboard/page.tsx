"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { accountStatusLabel } from "@/components/dashboard/StatusBadge";
import { ComingSoonCard } from "@/components/dashboard/ComingSoonCard";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { DateOfBirthPrompt } from "@/components/dashboard/DateOfBirthPrompt";
import { FeedSection } from "@/components/dashboard/FeedSection";
import { MembershipCard } from "@/components/dashboard/MembershipCard";
import { NewRequestMenu } from "@/components/dashboard/NewRequestMenu";
import { OrganizationsSection } from "@/components/dashboard/OrganizationsSection";
import { RecentRequestsCard } from "@/components/dashboard/RecentRequestsCard";
import { SponsorMessagesCard } from "@/components/dashboard/SponsorMessagesCard";

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

/** "Ada", "Ada and Ben", "Ada, Ben and Chi". */
function formatNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

function DashboardContent() {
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
            isApiError(caught) ? describeApiError(caught) : "Something went wrong loading your dashboard. Try refreshing."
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
  }, [reloadKey]);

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
        <PageHeader title="Dashboard" />
        <PageBody>
          <Card>
            <p className="text-sm text-ink" role="alert">
              {loadError ?? "Something went wrong loading your dashboard. Try refreshing."}
            </p>
            <div>
              <Button onClick={() => setReloadKey((key) => key + 1)}>Try again</Button>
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
      <PageHeader title="Dashboard" actions={<NewRequestMenu />} />
      <PageBody>
        {joinNotice?.kind === "success" && (
          <Notice tone="green" role="status">
            You&apos;ve joined the organization.
          </Notice>
        )}
        {joinNotice?.kind === "error" && (
          <Notice tone="red" role="alert">
            We couldn&apos;t complete joining that organization. The invite link may have expired. Try it again.
          </Notice>
        )}
        {user && user.role === "member" && user.date_of_birth === null && <DateOfBirthPrompt />}
        {turnedEighteen.length > 0 && (
          <Notice
            tone="orange"
            action={
              <ButtonLink href="/family" variant="secondary">
                Review your family
              </ButtonLink>
            }
          >
            {formatNames(turnedEighteen.map((dependent) => dependent.first_name))}{" "}
            {turnedEighteen.length === 1 ? "has" : "have"} turned 18 and{" "}
            {turnedEighteen.length === 1 ? "needs a login" : "need logins"} of their own to stay on your family.
          </Notice>
        )}

        <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
          <StatCard
            icon={IdCard}
            label="Membership"
            value={account ? accountStatusLabel(account.status) : "Pending setup"}
          />
          <StatCard
            icon={HeartHandshake}
            label="Humanitarian requests"
            value={`${data.humanitarian_requests.open_count} open`}
            href="/humanitarian"
          />
          <StatCard
            icon={Plane}
            label="Repatriation requests"
            value={`${data.repatriation_requests.open_count} open`}
            href="/repatriation"
          />
          <StatCard
            icon={Users}
            label="Family"
            value={familyCount === null ? "—" : `${familyCount} ${familyCount === 1 ? "person" : "people"}`}
            href="/family"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[264px_minmax(0,1fr)]">
          <FeedSection
            id="notifications"
            title="Notifications"
            recent={data.notifications.recent}
            emptyMessage="You're all caught up."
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
            title="Advocacy"
            recent={data.advocacy_notifications.recent}
            emptyMessage="No advocacy updates yet."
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
