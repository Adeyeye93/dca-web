import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Card } from "@/components/app/Card";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill } from "@/components/app/Badge";
import { ButtonLink } from "@/components/app/Button";
import { Notice } from "@/components/app/Notice";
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

function LoadingRows() {
  return <div className="h-[110px] animate-pulse rounded-[4px] border border-line bg-canvas" aria-hidden="true" />;
}

/** The family page's two tables: members with a login, and dependents. */
export function FamilyAccountSection({
  members,
  membersError,
  dependents,
  dependentsError,
  unreadBySponsorship,
}: FamilyAccountSectionProps) {
  const turnedEighteen = dependents?.filter((dependent) => dependent.turned_18) ?? [];

  return (
    <>
      {/* Only once there's a family to speak of, so a Single member isn't shown a seat count. */}
      {members && (members.length > 0 || (dependents?.length ?? 0) > 0) && (
        <SeatSummary memberCount={members.length} />
      )}

      {turnedEighteen.map((dependent) => (
        <TurnedEighteenPrompt key={dependent.id} dependent={dependent} />
      ))}

      <Card
        title="Members with a login"
        titleId="members-heading"
        actions={<ButtonLink href="/family/add">Add family member</ButtonLink>}
      >
        {membersError ? (
          <p className="text-sm text-muted">{membersError}</p>
        ) : members === null ? (
          <LoadingRows />
        ) : (
          <DataTable
            caption="Family members with their own login"
            columns={[
              {
                header: "Name",
                cell: (sponsorship) => (
                  <span className="font-medium">
                    {sponsorship.sponsored_user.first_name} {sponsorship.sponsored_user.last_name}
                  </span>
                ),
              },
              {
                header: "Member ID",
                className: "w-[140px]",
                cell: (sponsorship) => sponsorship.sponsored_user.account?.member_id ?? "Pending",
              },
              {
                header: "Status",
                className: "w-[220px]",
                cell: (sponsorship) => (
                  <span className="flex flex-wrap items-center gap-2">
                    {sponsorship.sponsored_user.account && (
                      <StatusBadge status={sponsorship.sponsored_user.account.status} />
                    )}
                    {sponsorship.action_required && <StatusPill tone="orange">Action required</StatusPill>}
                  </span>
                ),
              },
              {
                header: "Messages",
                className: "w-[150px]",
                cell: (sponsorship) => {
                  const unread = unreadBySponsorship[sponsorship.id] ?? 0;
                  return (
                    <Link
                      href={`/family/${sponsorship.id}/messages`}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-ink px-2.5 py-1 text-xs font-medium text-ink hover:bg-wash"
                    >
                      <MessageCircle size={14} aria-hidden="true" />
                      Messages
                      {unread > 0 && (
                        <span className="rounded-full bg-ink px-1.5 text-[10px] font-semibold text-white">
                          {unread}
                          <span className="sr-only"> unread</span>
                        </span>
                      )}
                    </Link>
                  );
                },
              },
            ]}
            rows={members}
            getKey={(sponsorship) => sponsorship.id}
            empty="No family members with a login yet. Adults 18 or older get their own login."
          />
        )}
      </Card>

      <Card
        title="Dependents"
        titleId="dependents-heading"
        actions={
          <ButtonLink href="/family/dependents/add" variant="secondary">
            Add dependent
          </ButtonLink>
        }
      >
        {dependentsError ? (
          <p className="text-sm text-muted">{dependentsError}</p>
        ) : dependents === null ? (
          <LoadingRows />
        ) : (
          <DataTable
            caption="Dependents: children on your family, with no login"
            columns={[
              {
                header: "Name",
                cell: (dependent) => (
                  <span className="font-medium">
                    {dependent.first_name} {dependent.last_name}
                  </span>
                ),
              },
              { header: "Relationship", cell: (dependent) => DEPENDENT_RELATIONSHIP_LABELS[dependent.relationship] },
              {
                header: "Age",
                // An age, never the date of birth itself, on any list.
                cell: (dependent) =>
                  dependent.turned_18 ? <StatusPill tone="orange">Turned 18</StatusPill> : describeAge(dependent.date_of_birth),
              },
              { header: "Member ID", className: "w-[140px]", cell: (dependent) => dependent.member_id },
              {
                header: "Action",
                className: "w-[90px] text-right",
                cell: (dependent) => (
                  <Link
                    href={`/family/dependents/${dependent.id}`}
                    className="text-sm font-medium text-ink underline underline-offset-2"
                    aria-label={`Edit ${dependent.first_name} ${dependent.last_name}`}
                  >
                    Edit
                  </Link>
                ),
              },
            ]}
            rows={dependents}
            getKey={(dependent) => dependent.id}
            empty="No dependents yet. Children under 18 are added as dependents, with no login."
          />
        )}
      </Card>
    </>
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
    <Notice tone={overLimit ? "orange" : "neutral"}>
      {overLimit
        ? `A Family plan covers up to ${FAMILY_PLAN_SEATS} people with a login, you included. You have ${seatsInUse}.`
        : `${seatsInUse} of ${FAMILY_PLAN_SEATS} Family plan seats in use (you and members with a login).`}{" "}
      Dependents don&apos;t take a seat.
    </Notice>
  );
}
