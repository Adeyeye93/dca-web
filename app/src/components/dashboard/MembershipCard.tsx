import { Card } from "@/components/app/Card";
import { useTranslations } from "next-intl";
import type { MemberAccount } from "@/lib/api/auth";
import { useLabels } from "@/i18n/useLabels";
import { StatusBadge } from "./StatusBadge";
import { formatDate } from "./formatDate";

export function MembershipCard({ account }: { account: MemberAccount | null }) {
  const t = useTranslations("Dashboard.membership");
  const labels = useLabels();
  return (
    <Card title={t("title")} titleId="membership-heading">
      {account === null ? (
        <p className="text-sm text-muted">{t("pending")}</p>
      ) : (
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <dt className="text-muted">{t("type")}</dt>
            <dd className="font-medium text-ink">{labels.accountType(account.account_type)}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted">{t("memberId")}</dt>
            <dd className="font-medium text-ink">{account.member_id}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted">{t("since")}</dt>
            <dd className="font-medium text-ink">{account.activated_at ? formatDate(account.activated_at) : t("notActive")}</dd>
          </div>
          <div className="flex flex-col gap-1 sm:col-span-3">
            <dt className="sr-only">{t("status")}</dt>
            <dd>
              <StatusBadge status={account.status} showDescription />
            </dd>
          </div>
        </dl>
      )}
    </Card>
  );
}
