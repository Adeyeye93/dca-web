"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { HeartHandshake, Plane, Bell, Megaphone } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getDashboard, type DashboardResponse } from "@/lib/api/dashboard";
import {
  listFamilyMembers,
  listDependents,
  getUnreadMessageCount,
  type Dependent,
  type FamilySponsorship,
} from "@/lib/api/family";
import { isApiError, describeApiError } from "@/lib/api/errors";
import { MembershipCard } from "@/components/dashboard/MembershipCard";
import { OrganizationsSection } from "@/components/dashboard/OrganizationsSection";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { DCVerifyBanner } from "@/components/dashboard/DCVerifyBanner";
import { LifeSolidarityCard } from "@/components/dashboard/LifeSolidarityCard";
import { RequestsSummary } from "@/components/dashboard/RequestsSummary";
import { HUMANITARIAN_STATUS_STYLES, REPATRIATION_STATUS_STYLES } from "@/components/dashboard/requestStatusStyles";
import { FeedSection } from "@/components/dashboard/FeedSection";
import { FamilyAccountSection } from "@/components/dashboard/FamilyAccountSection";
import { SponsorMessagesCard } from "@/components/dashboard/SponsorMessagesCard";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";
import { DateOfBirthPrompt } from "@/components/dashboard/DateOfBirthPrompt";

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const { user, logout } = useAuth();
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
  const [familyError, setFamilyError] = useState<string | null>(null);
  const [dependents, setDependents] = useState<Dependent[] | null>(null);
  const [dependentsError, setDependentsError] = useState<string | null>(null);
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
            isApiError(caught)
              ? describeApiError(caught)
              : "Something went wrong loading your dashboard — try refreshing."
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

  // Any member can have sponsored family members (adding the first one is
  // what upgrades an account to "family" server-side), so this is fetched
  // unconditionally rather than only for existing family-type accounts.
  useEffect(() => {
    let cancelled = false;
    listFamilyMembers()
      .then((members) => {
        if (!cancelled) setFamilyMembers(members);
      })
      .catch((caught) => {
        if (!cancelled) {
          setFamilyError(isApiError(caught) ? describeApiError(caught) : "Couldn't load family members.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Same reasoning as family members: any member can add a first dependent.
  // The list is sponsor-only server-side, so it's simply empty for everyone else.
  useEffect(() => {
    let cancelled = false;
    listDependents()
      .then((result) => {
        if (!cancelled) setDependents(result);
      })
      .catch((caught) => {
        if (!cancelled) {
          setDependentsError(isApiError(caught) ? describeApiError(caught) : "Couldn't load dependents.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Side-effect-free (unlike fetching a thread itself, which marks it read)
  // so it's safe to call just for a badge, on every visit, for any member —
  // it covers unread counts on both sides of a sponsorship (as sponsor and
  // as sponsored member) in one call.
  useEffect(() => {
    let cancelled = false;
    getUnreadMessageCount()
      .then((result) => {
        if (cancelled) return;
        const bySponsorship: Record<string, number> = {};
        for (const row of result.by_sponsorship) {
          bySponsorship[row.sponsorship_id] = row.unread_count;
        }
        setUnreadBySponsorship(bySponsorship);
      })
      .catch(() => {
        // Non-critical — the badges just stay at zero if this fails.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const turnedEighteen = dependents?.filter((dependent) => dependent.turned_18) ?? [];

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (loadError || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <p className="text-base" style={{ color: "#1E2A2C" }}>
          {loadError ?? "Something went wrong loading your dashboard — try refreshing."}
        </p>
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          className="mt-4 inline-flex items-center rounded px-4 py-2 text-sm font-semibold"
          style={{ backgroundColor: "#C0823F", color: "#0E262B" }}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6" style={{ backgroundColor: "#F7F4EE" }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm" style={{ color: "#8C8577" }}>
            Welcome back
          </p>
          <p className="text-2xl font-semibold" style={{ color: "#14333A" }}>
            {user?.first_name}
          </p>
          <p className="mt-1 text-xs" style={{ color: "#8C8577" }}>
            Signed in as {user?.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/account/change-password" className="rounded border border-zinc-300 px-3 py-1.5 text-sm">
            Change password
          </Link>
          <button onClick={() => logout()} className="rounded border border-zinc-300 px-3 py-1.5 text-sm">
            Log out
          </button>
        </div>
      </div>

      {joinNotice?.kind === "success" && (
        <p className="rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
          You&apos;ve joined the organization.
        </p>
      )}
      {joinNotice?.kind === "error" && (
        <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
          We couldn&apos;t complete joining that organization. The invite link may have expired — try
          it again.
        </p>
      )}

      {user && user.role === "member" && user.date_of_birth === null && <DateOfBirthPrompt />}

      {turnedEighteen.length > 0 && (
        <p
          className="rounded border px-3 py-2 text-sm"
          style={{ backgroundColor: "#F5EBDA", borderColor: "#E4CFA6", color: "#5C4319" }}
        >
          {formatNames(turnedEighteen.map((dependent) => dependent.first_name))}{" "}
          {turnedEighteen.length === 1 ? "has" : "have"} turned 18 and{" "}
          {turnedEighteen.length === 1 ? "needs a login" : "need logins"} of their own to stay on your
          family.{" "}
          <a href="#family" className="font-medium underline underline-offset-2">
            Review your family
          </a>
        </p>
      )}

      <MembershipCard account={data.member.account} />

      <QuickActions />

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href="/humanitarian" className="underline underline-offset-2" style={{ color: "#4D5A5C" }}>
          View humanitarian requests
        </Link>
        <Link href="/concierge" className="underline underline-offset-2" style={{ color: "#4D5A5C" }}>
          View concierge requests
        </Link>
        <Link href="/repatriation" className="underline underline-offset-2" style={{ color: "#4D5A5C" }}>
          View repatriation requests
        </Link>
        <Link href="/education/resources" className="underline underline-offset-2" style={{ color: "#4D5A5C" }}>
          Education resources
        </Link>
        <Link href="/education/seminars" className="underline underline-offset-2" style={{ color: "#4D5A5C" }}>
          Seminars
        </Link>
        <Link href="/education/career-referrals" className="underline underline-offset-2" style={{ color: "#4D5A5C" }}>
          Career referrals
        </Link>
      </div>

      <DCVerifyBanner />
      <LifeSolidarityCard />

      <OrganizationsSection organizations={data.organizations} />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <RequestsSummary
          title="Humanitarian support"
          icon={HeartHandshake}
          openCount={data.humanitarian_requests.open_count}
          recent={data.humanitarian_requests.recent}
          statusStyles={HUMANITARIAN_STATUS_STYLES}
          emptyMessage="No requests yet — we're here whenever you need us."
          getDisplayText={(item) => item.summary}
          detailHrefBase="/humanitarian"
        />

        <RequestsSummary
          title="Repatriation assistance"
          icon={Plane}
          openCount={data.repatriation_requests.open_count}
          recent={data.repatriation_requests.recent}
          statusStyles={REPATRIATION_STATUS_STYLES}
          emptyMessage="No requests yet — we're here whenever you need us."
          getDisplayText={(item) => item.destination_country}
          detailHrefBase="/repatriation"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <FeedSection
          title="Notifications"
          icon={Bell}
          recent={data.notifications.recent}
          emptyMessage="You're all caught up."
        />

        <FeedSection
          title="Advocacy"
          icon={Megaphone}
          recent={data.advocacy_notifications.recent}
          emptyMessage="No advocacy updates yet."
        />
      </div>

      {data.member.sponsorship && (
        <SponsorMessagesCard
          sponsorshipId={data.member.sponsorship.id}
          sponsor={data.member.sponsorship.sponsor}
          unreadCount={unreadBySponsorship[data.member.sponsorship.id] ?? 0}
        />
      )}

      <FamilyAccountSection
        members={familyMembers}
        membersError={familyError}
        dependents={dependents}
        dependentsError={dependentsError}
        unreadBySponsorship={unreadBySponsorship}
      />
    </div>
  );
}

/** "Ada", "Ada and Ben", "Ada, Ben and Chi". */
function formatNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
