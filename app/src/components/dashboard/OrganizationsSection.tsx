import Link from "next/link";
import { Building2 } from "lucide-react";
import type { DashboardOrganization } from "@/lib/api/dashboard";

export function OrganizationsSection({ organizations }: { organizations: DashboardOrganization[] }) {
  return (
    <section
      className="rounded-lg border p-6"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E0D8C3" }}
      aria-labelledby="organizations-heading"
    >
      <div className="flex items-center gap-2">
        <Building2 size={16} color="#4D5A5C" />
        <h2
          id="organizations-heading"
          className="text-sm font-medium uppercase tracking-wide"
          style={{ color: "#4D5A5C" }}
        >
          Organizations
        </h2>
      </div>

      {organizations.length === 0 ? (
        <p className="mt-3 text-sm" style={{ color: "#1E2A2C" }}>
          You&apos;re not part of any organizations yet. Ask the organization for their invite link
          or QR code to join.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {organizations.map((org) => (
            <li key={org.id}>
              <Link
                href={`/organizations/${org.id}`}
                className="flex items-center justify-between rounded border px-4 py-3 text-sm hover:bg-[#FAF8F3]"
                style={{ borderColor: "#E0D8C3", color: "#1E2A2C" }}
              >
                <span>{org.name}</span>
                <span style={{ color: "#8C8577" }}>{org.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
