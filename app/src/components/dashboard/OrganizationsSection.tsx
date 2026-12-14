import Link from "next/link";
import { Building2 } from "lucide-react";
import { Card } from "@/components/app/Card";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill, type Tone } from "@/components/app/Badge";
import type { DashboardOrganization } from "@/lib/api/dashboard";

const ORG_STATUS: Record<DashboardOrganization["status"], { label: string; tone: Tone }> = {
  approved: { label: "Approved", tone: "green" },
  pending: { label: "Pending review", tone: "orange" },
  rejected: { label: "Not approved", tone: "red" },
};

/** The member's organizations, as the kit's "Companies" table. */
export function OrganizationsSection({ organizations }: { organizations: DashboardOrganization[] }) {
  return (
    <Card title="Your organizations" titleId="organizations-heading">
      <DataTable
        caption="Organizations you belong to"
        columns={[
          {
            header: "Organization",
            cell: (org) => (
              <span className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-wash text-muted">
                  <Building2 size={16} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <Link href={`/organizations/${org.id}`} className="font-medium text-ink underline-offset-2 hover:underline">
                  {org.name}
                </Link>
              </span>
            ),
          },
          {
            header: "Your role",
            cell: (org) => (org.is_authorized_representative ? "Authorized representative" : "Member"),
          },
          {
            header: "Status",
            className: "w-[160px]",
            cell: (org) => <StatusPill tone={ORG_STATUS[org.status].tone}>{ORG_STATUS[org.status].label}</StatusPill>,
          },
        ]}
        rows={organizations}
        getKey={(org) => org.id}
        empty="You're not part of any organizations yet. Ask the organization for their invite link or QR code to join."
      />
    </Card>
  );
}
