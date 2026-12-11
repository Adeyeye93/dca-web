import { IdCard } from "lucide-react";
import type { AccountType, MemberAccount } from "@/lib/api/auth";
import { StatusBadge } from "./StatusBadge";

const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  single: "Single membership",
  family: "Family membership",
  group_affiliate: "Group-affiliate membership",
};

export function MembershipCard({ account }: { account: MemberAccount | null }) {
  return (
    <section
      className="rounded-lg border p-6 sm:p-8"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E0D8C3" }}
      aria-labelledby="membership-heading"
    >
      <div className="flex items-center gap-2">
        <IdCard size={16} color="#4D5A5C" />
        <h2
          id="membership-heading"
          className="text-sm font-medium uppercase tracking-wide"
          style={{ color: "#4D5A5C" }}
        >
          Membership
        </h2>
      </div>

      {account === null ? (
        <p className="mt-3 text-base" style={{ color: "#1E2A2C" }}>
          Membership details pending setup.
        </p>
      ) : (
        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-2xl font-semibold" style={{ color: "#14333A" }}>
              {ACCOUNT_TYPE_LABEL[account.account_type]}
            </p>
            <p className="mt-1 text-sm" style={{ color: "#4D5A5C" }}>
              Member ID:{" "}
              <span className="font-medium" style={{ color: "#1E2A2C" }}>
                {account.member_id}
              </span>
            </p>
          </div>

          <StatusBadge status={account.status} showDescription />
        </div>
      )}
    </section>
  );
}
