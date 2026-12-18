import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/app/Card";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill } from "@/components/app/Badge";
import { ButtonLink } from "@/components/app/Button";
import { Notice } from "@/components/app/Notice";
import {
  FAMILY_PLAN_SEATS,
  type Dependent,
  type FamilySponsorship,
} from "@/lib/api/family";
import { ageFromDateOfBirth } from "@/lib/ages";
import { useLabels } from "@/i18n/useLabels";
import { TurnedEighteenPrompt } from "@/components/family/TurnedEighteenPrompt";
import { StatusBadge } from "./StatusBadge";
import { Link } from "@/i18n/navigation";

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
  const t = useTranslations("Family");
  const labels = useLabels();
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
        title={t("members.title")}
        titleId="members-heading"
        actions={<ButtonLink href="/family/add">{t("members.add")}</ButtonLink>}
      >
        {membersError ? (
          <p className="text-sm text-muted">{membersError}</p>
        ) : members === null ? (
          <LoadingRows />
        ) : (
          <DataTable
            caption={t("members.caption")}
            columns={[
              {
                header: t("members.name"),
                cell: (sponsorship) => (
                  <span className="font-medium">
                    <bdi>{sponsorship.sponsored_user.first_name} {sponsorship.sponsored_user.last_name}</bdi>
                  </span>
                ),
              },
              {
                header: t("members.memberId"),
                className: "w-[140px]",
                cell: (sponsorship) => sponsorship.sponsored_user.account?.member_id ?? t("members.pending"),
              },
              {
                header: t("members.status"),
                className: "w-[220px]",
                cell: (sponsorship) => (
                  <span className="flex flex-wrap items-center gap-2">
                    {sponsorship.sponsored_user.account && (
                      <StatusBadge status={sponsorship.sponsored_user.account.status} />
                    )}
                    {sponsorship.action_required && <StatusPill tone="orange">{t("members.actionRequired")}</StatusPill>}
                  </span>
                ),
              },
              {
                header: t("members.messages"),
                className: "w-[150px]",
                cell: (sponsorship) => {
                  const unread = unreadBySponsorship[sponsorship.id] ?? 0;
                  return (
                    <Link
                      href={`/family/${sponsorship.id}/messages`}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-ink px-2.5 py-1 text-xs font-medium text-ink hover:bg-wash"
                    >
                      <MessageCircle size={14} aria-hidden="true" />
                      {t("members.messages")}
                      {unread > 0 && (
                        <span className="rounded-full bg-ink px-1.5 text-[10px] font-semibold text-white">
                          {unread}
                          <span className="sr-only"> {t("members.unread")}</span>
                        </span>
                      )}
                    </Link>
                  );
                },
              },
            ]}
            rows={members}
            getKey={(sponsorship) => sponsorship.id}
            empty={t("members.empty")}
          />
        )}
      </Card>

      <Card
        title={t("dependents.title")}
        titleId="dependents-heading"
        actions={
          <ButtonLink href="/family/dependents/add" variant="secondary">
            {t("dependents.add")}
          </ButtonLink>
        }
      >
        {dependentsError ? (
          <p className="text-sm text-muted">{dependentsError}</p>
        ) : dependents === null ? (
          <LoadingRows />
        ) : (
          <DataTable
            caption={t("dependents.caption")}
            columns={[
              {
                header: t("dependents.name"),
                cell: (dependent) => (
                  <span className="font-medium">
                    <bdi>{dependent.first_name} {dependent.last_name}</bdi>
                  </span>
                ),
              },
              { header: t("dependents.relationship"), cell: (dependent) => labels.dependentRelationship(dependent.relationship) },
              {
                header: t("dependents.age"),
                // An age, never the date of birth itself, on any list.
                cell: (dependent) => {
                  if (dependent.turned_18) return <StatusPill tone="orange">{t("dependents.turned18")}</StatusPill>;
                  const age = ageFromDateOfBirth(dependent.date_of_birth);
                  return age === null || age < 0 ? null : t("dependents.ageValue", { age });
                },
              },
              { header: t("dependents.memberId"), className: "w-[140px]", cell: (dependent) => dependent.member_id },
              {
                header: t("dependents.action"),
                className: "w-[90px] text-end",
                cell: (dependent) => (
                  <Link
                    href={`/family/dependents/${dependent.id}`}
                    className="text-sm font-medium text-ink underline underline-offset-2"
                    aria-label={t("dependents.editLabel", { name: `${dependent.first_name} ${dependent.last_name}`.trim() })}
                  >
                    {t("dependents.edit")}
                  </Link>
                ),
              },
            ]}
            rows={dependents}
            getKey={(dependent) => dependent.id}
            empty={t("dependents.empty")}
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
  const t = useTranslations("Family");
  const seatsInUse = memberCount + 1;
  const overLimit = seatsInUse > FAMILY_PLAN_SEATS;
  return (
    <Notice tone={overLimit ? "orange" : "neutral"}>
      {overLimit
        ? t("seatsOver", { total: FAMILY_PLAN_SEATS, used: seatsInUse })
        : t("seats", { total: FAMILY_PLAN_SEATS, used: seatsInUse })}
    </Notice>
  );
}
