import { Card } from "@/components/app/Card";
import { useTranslations } from "next-intl";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill, Tag } from "@/components/app/Badge";
import { ButtonLink } from "@/components/app/Button";
import type { DashboardHumanitarianRequest, DashboardRepatriationRequest } from "@/lib/api/dashboard";
import { HUMANITARIAN_STATUS_TONES, REPATRIATION_STATUS_TONES } from "./requestStatusStyles";
import { useLabels } from "@/i18n/useLabels";
import type { Tone } from "@/components/app/Badge";
import { formatDate } from "./formatDate";
import { Link } from "@/i18n/navigation";

interface Row {
  key: string;
  href: string;
  title: string;
  kind: "humanitarian" | "repatriation";
  status: { label: string; tone: Tone };
  createdAt: string;
}

interface RecentRequestsCardProps {
  humanitarian: DashboardHumanitarianRequest[];
  repatriation: DashboardRepatriationRequest[];
}

/** The member's latest requests of both kinds in one table, newest first, as the kit's "People" table. */
export function RecentRequestsCard({ humanitarian, repatriation }: RecentRequestsCardProps) {
  const t = useTranslations("Dashboard.recent");
  const tNav = useTranslations("App.nav");
  const labels = useLabels();
  const rows: Row[] = [
    ...humanitarian.map((item) => ({
      key: `h-${item.id}`,
      href: `/humanitarian/${item.id}`,
      title: item.summary,
      kind: "humanitarian" as const,
      status: { label: labels.humanitarianStatus(item.status), tone: HUMANITARIAN_STATUS_TONES[item.status] },
      createdAt: item.created_at,
    })),
    ...repatriation.map((item) => ({
      key: `r-${item.id}`,
      href: `/repatriation/${item.id}`,
      title: t("repatriationTo", { country: item.destination_country }),
      kind: "repatriation" as const,
      status: { label: labels.repatriationStatus(item.status), tone: REPATRIATION_STATUS_TONES[item.status] },
      createdAt: item.created_at,
    })),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  return (
    <Card
      title={t("title")}
      titleId="recent-requests-heading"
      actions={
        <>
          <ButtonLink href="/humanitarian" variant="secondary">
            {tNav("humanitarian")}
          </ButtonLink>
          <ButtonLink href="/repatriation" variant="secondary">
            {tNav("repatriation")}
          </ButtonLink>
        </>
      }
    >
      <DataTable
        caption={t("caption")}
        columns={[
          {
            header: t("request"),
            cell: (row) => (
              <Link href={row.href} className="font-medium text-ink underline-offset-2 hover:underline">
                <bdi>{row.title}</bdi>
              </Link>
            ),
          },
          {
            header: t("type"),
            className: "w-[150px]",
            cell: (row) => <Tag tone={row.kind === "humanitarian" ? "purple" : "blue"}>{labels.requestType(row.kind)}</Tag>,
          },
          {
            header: t("status"),
            className: "w-[200px]",
            cell: (row) => <StatusPill tone={row.status.tone}>{row.status.label}</StatusPill>,
          },
          { header: t("submitted"), className: "w-[140px] whitespace-nowrap", cell: (row) => formatDate(row.createdAt) },
        ]}
        rows={rows}
        getKey={(row) => row.key}
        empty={t("empty")}
      />
    </Card>
  );
}
