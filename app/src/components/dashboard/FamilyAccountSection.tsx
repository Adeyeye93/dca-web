import Link from "next/link";
import { Users, MessageCircle } from "lucide-react";
import {
  DEPENDENT_RELATIONSHIP_LABELS,
  FAMILY_PLAN_SEATS,
  type Dependent,
  type FamilySponsorship,
} from "@/lib/api/family";
import { describeAge } from "@/lib/ages";
import { TurnedEighteenPrompt } from "@/components/family/TurnedEighteenPrompt";
import { StatusBadge } from "./StatusBadge";

interface FamilyAccountSectionProps {
  /** Adults with their own login. */
  members: FamilySponsorship[] | null;
  membersError: string | null;
  /** Children with no login. */
  dependents: Dependent[] | null;
  dependentsError: string | null;
  /** sponsorship id -> unread message count, from getUnreadMessageCount(). */
  unreadBySponsorship: Record<string, number>;
}

export function FamilyAccountSection({
  members,
  membersError,
  dependents,
  dependentsError,
  unreadBySponsorship,
}: FamilyAccountSectionProps) {
  return (
    <section
      id="family"
      className="scroll-mt-6 rounded-lg border p-6"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E0D8C3" }}
      aria-labelledby="family-heading"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Users size={16} color="#4D5A5C" />
          <h2
            id="family-heading"
            className="text-sm font-medium uppercase tracking-wide"
            style={{ color: "#4D5A5C" }}
          >
            Family account
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/family/add"
            className="rounded px-3 py-1.5 text-sm font-medium text-white"
            style={{ backgroundColor: "#C0823F" }}
          >
            Add family member
          </Link>
          <Link
            href="/family/dependents/add"
            className="rounded border px-3 py-1.5 text-sm font-medium"
            style={{ borderColor: "#C0823F", color: "#8A5F22" }}
          >
            Add dependent
          </Link>
        </div>
      </div>

      {/* Only once there's a family to speak of, so a Single member isn't shown a seat count. */}
      {members && (members.length > 0 || (dependents?.length ?? 0) > 0) && (
        <SeatSummary memberCount={members.length} />
      )}

      <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide" style={{ color: "#8C8577" }}>
        Members with a login
      </h3>
      {members === null && !membersError ? (
        <ListSkeleton />
      ) : membersError ? (
        <p className="mt-2 text-sm" style={{ color: "#4D5A5C" }}>
          {membersError}
        </p>
      ) : members && members.length === 0 ? (
        <p className="mt-2 text-sm" style={{ color: "#1E2A2C" }}>
          No family members with a login yet. Adults 18 or older get their own login.
        </p>
      ) : (
        members && (
          <ul className="mt-2 flex flex-col gap-2">
            {members.map((sponsorship) => {
              const { sponsored_user: sponsoredUser } = sponsorship;
              return (
                <li
                  key={sponsorship.id}
                  className="flex flex-col gap-2 rounded border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  style={{ borderColor: "#E0D8C3" }}
                >
                  <div>
                    <p className="text-sm font-medium" style={{ color: "#1E2A2C" }}>
                      {sponsoredUser.first_name} {sponsoredUser.last_name}
                    </p>
                    {sponsoredUser.account && (
                      <p className="text-xs" style={{ color: "#8C8577" }}>
                        Member ID: {sponsoredUser.account.member_id}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {sponsorship.action_required && (
                      <span
                        className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium"
                        style={{ backgroundColor: "#F5EBDA", color: "#8A5F22", borderColor: "#E4CFA6" }}
                      >
                        Action required
                      </span>
                    )}
                    {sponsoredUser.account && <StatusBadge status={sponsoredUser.account.status} />}
                    <Link
                      href={`/family/${sponsorship.id}/messages`}
                      className="flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium"
                      style={{ borderColor: "#E0D8C3", color: "#4D5A5C" }}
                    >
                      <MessageCircle size={14} />
                      Messages
                      {unreadBySponsorship[sponsorship.id] > 0 && (
                        <span
                          className="inline-flex min-w-[1.1rem] items-center justify-center rounded-full px-1 text-[10px] font-semibold"
                          style={{ backgroundColor: "#C0823F", color: "#FFFFFF" }}
                        >
                          {unreadBySponsorship[sponsorship.id]}
                        </span>
                      )}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )
      )}

      <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide" style={{ color: "#8C8577" }}>
        Dependents
      </h3>
      {dependents === null && !dependentsError ? (
        <ListSkeleton />
      ) : dependentsError ? (
        <p className="mt-2 text-sm" style={{ color: "#4D5A5C" }}>
          {dependentsError}
        </p>
      ) : dependents && dependents.length === 0 ? (
        <p className="mt-2 text-sm" style={{ color: "#1E2A2C" }}>
          No dependents yet. Children under 18 are added as dependents, with no login.
        </p>
      ) : (
        dependents && (
          <ul className="mt-2 flex flex-col gap-2">
            {dependents.map((dependent) => (
              <li
                key={dependent.id}
                className="flex flex-col gap-2 rounded border px-4 py-3"
                style={{ borderColor: "#E0D8C3" }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium" style={{ color: "#1E2A2C" }}>
                      {dependent.first_name} {dependent.last_name}
                    </p>
                    {/* An age, never the date of birth itself, on any list. */}
                    <p className="text-xs" style={{ color: "#8C8577" }}>
                      {[
                        DEPENDENT_RELATIONSHIP_LABELS[dependent.relationship],
                        dependent.turned_18 ? null : describeAge(dependent.date_of_birth),
                        `Member ID: ${dependent.member_id}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <Link
                    href={`/family/dependents/${dependent.id}`}
                    className="rounded border px-2.5 py-1 text-xs font-medium"
                    style={{ borderColor: "#E0D8C3", color: "#4D5A5C" }}
                  >
                    Edit
                  </Link>
                </div>
                {dependent.turned_18 && <TurnedEighteenPrompt dependent={dependent} />}
              </li>
            ))}
          </ul>
        )
      )}
    </section>
  );
}

/**
 * Family plan seats are the sponsor plus adults with logins. Dependents take
 * none. Display only: the backend enforces the real limit at checkout.
 */
function SeatSummary({ memberCount }: { memberCount: number }) {
  const seatsInUse = memberCount + 1;
  const overLimit = seatsInUse > FAMILY_PLAN_SEATS;
  return (
    <p className="mt-3 text-xs" style={{ color: overLimit ? "#8A5F22" : "#8C8577" }}>
      {overLimit
        ? `A Family plan covers up to ${FAMILY_PLAN_SEATS} people with a login, you included. You have ${seatsInUse}.`
        : `${seatsInUse} of ${FAMILY_PLAN_SEATS} Family plan seats in use (you and members with a login).`}{" "}
      Dependents don&apos;t take a seat.
    </p>
  );
}

function ListSkeleton() {
  return (
    <div className="mt-2 flex flex-col gap-2" aria-hidden="true">
      <div className="h-12 animate-pulse rounded" style={{ backgroundColor: "#EFECE6" }} />
    </div>
  );
}
