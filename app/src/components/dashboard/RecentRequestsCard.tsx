import Link from "next/link";
import { Card } from "@/components/app/Card";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill, Tag } from "@/components/app/Badge";
import { ButtonLink } from "@/components/app/Button";
import type { DashboardHumanitarianRequest, DashboardRepatriationRequest } from "@/lib/api/dashboard";
import { HUMANITARIAN_STATUS_STYLES, REPATRIATION_STATUS_STYLES, type StatusStyle } from "./requestStatusStyles";
import { formatDate } from "./formatDate";

interface Row {
  key: string;
  href: string;
  title: string;
  kind: "Humanitarian" | "Repatriation";
  status: StatusStyle;
  createdAt: string;
}

interface RecentRequestsCardProps {
  humanitarian: DashboardHumanitarianRequest[];
  repatriation: DashboardRepatriationRequest[];
}

/** The member's latest requests of both kinds in one table, newest first, as the kit's "People" table. */
export function RecentRequestsCard({ humanitarian, repatriation }: RecentRequestsCardProps) {
  const rows: Row[] = [
    ...humanitarian.map((item) => ({
      key: `h-${item.id}`,
      href: `/humanitarian/${item.id}`,
      title: item.summary,
      kind: "Humanitarian" as const,
      status: HUMANITARIAN_STATUS_STYLES[item.status],
      createdAt: item.created_at,
    })),
    ...repatriation.map((item) => ({
      key: `r-${item.id}`,
      href: `/repatriation/${item.id}`,
      title: `Repatriation to ${item.destination_country}`,
      kind: "Repatriation" as const,
      status: REPATRIATION_STATUS_STYLES[item.status],
      createdAt: item.created_at,
    })),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  return (
    <Card
      title="Recent requests"
      titleId="recent-requests-heading"
      actions={
        <>
          <ButtonLink href="/humanitarian" variant="secondary">
            Humanitarian
          </ButtonLink>
          <ButtonLink href="/repatriation" variant="secondary">
            Repatriation
          </ButtonLink>
        </>
      }
    >
      <DataTable
        caption="Your most recent humanitarian and repatriation requests"
        columns={[
          {
            header: "Request",
            cell: (row) => (
              <Link href={row.href} className="font-medium text-ink underline-offset-2 hover:underline">
                {row.title}
              </Link>
            ),
          },
          {
            header: "Type",
            className: "w-[150px]",
            cell: (row) => <Tag tone={row.kind === "Humanitarian" ? "purple" : "blue"}>{row.kind}</Tag>,
          },
          {
            header: "Status",
            className: "w-[200px]",
            cell: (row) => <StatusPill tone={row.status.tone}>{row.status.label}</StatusPill>,
          },
          { header: "Submitted", className: "w-[140px] whitespace-nowrap", cell: (row) => formatDate(row.createdAt) },
        ]}
        rows={rows}
        getKey={(row) => row.key}
        empty="No requests yet. We're here whenever you need us: use New request above."
      />
    </Card>
  );
}
