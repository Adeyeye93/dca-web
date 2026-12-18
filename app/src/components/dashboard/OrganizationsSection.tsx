import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/app/Card";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill, type Tone } from "@/components/app/Badge";
import type { DashboardOrganization } from "@/lib/api/dashboard";
import { useLabels } from "@/i18n/useLabels";
import { Link } from "@/i18n/navigation";

const ORG_STATUS_TONE: Record<DashboardOrganization["status"], Tone> = {
  approved: "green",
  pending: "orange",
  rejected: "red",
};

/** The member's organizations, as the kit's "Companies" table. */
export function OrganizationsSection({ organizations }: { organizations: DashboardOrganization[] }) {
  const t = useTranslations("Dashboard.organizations");
  const labels = useLabels();
  return (
    <Card title={t("title")} titleId="organizations-heading">
      <DataTable
        caption={t("caption")}
        columns={[
          {
            header: t("organization"),
            cell: (org) => (
              <span className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-wash text-muted">
                  <Building2 size={16} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <Link href={`/organizations/${org.id}`} className="font-medium text-ink underline-offset-2 hover:underline">
                  <bdi>{org.name}</bdi>
                </Link>
              </span>
            ),
          },
          {
            header: t("role"),
            cell: (org) => (org.is_authorized_representative ? t("authorizedRepresentative") : t("member")),
          },
          {
            header: t("status"),
            className: "w-[160px]",
            cell: (org) => <StatusPill tone={ORG_STATUS_TONE[org.status]}>{labels.orgStatus(org.status)}</StatusPill>,
          },
        ]}
        rows={organizations}
        getKey={(org) => org.id}
        empty={t("empty")}
      />
    </Card>
  );
}
