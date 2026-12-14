import { Card } from "@/components/app/Card";
import type { AccountType, MemberAccount } from "@/lib/api/auth";
import { StatusBadge } from "./StatusBadge";
import { formatDate } from "./formatDate";

const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  single: "Single membership",
  family: "Family membership",
  group_affiliate: "Group-affiliate membership",
};

export function MembershipCard({ account }: { account: MemberAccount | null }) {
  return (
    <Card title="Membership" titleId="membership-heading">
      {account === null ? (
        <p className="text-sm text-muted">Membership details are still being set up.</p>
      ) : (
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <dt className="text-muted">Type</dt>
            <dd className="font-medium text-ink">{ACCOUNT_TYPE_LABEL[account.account_type]}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted">Member ID</dt>
            <dd className="font-medium text-ink">{account.member_id}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted">Member since</dt>
            <dd className="font-medium text-ink">{account.activated_at ? formatDate(account.activated_at) : "Not active yet"}</dd>
          </div>
          <div className="flex flex-col gap-1 sm:col-span-3">
            <dt className="sr-only">Status</dt>
            <dd>
              <StatusBadge status={account.status} showDescription />
            </dd>
          </div>
        </dl>
      )}
    </Card>
  );
}
