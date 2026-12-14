"use client";

import { use, useCallback, useEffect, useState } from "react";
import {
  getConciergeRequest,
  listConciergeServices,
  listConciergeDocuments,
  uploadConciergeDocument,
  CONCIERGE_STATUS_LABELS,
  RELATIONSHIP_LABELS,
  CONCIERGE_SERVICE_TYPE_LABELS,
  CONCIERGE_SERVICE_STATUS_LABELS,
  CONCIERGE_DOCUMENT_TYPE_OPTIONS,
  type ConciergeDocumentType,
  type ConciergeRequestItem,
  type ConciergeServiceItem,
  type ConciergeServiceStatus,
} from "@/lib/api/concierge";
import { CONCIERGE_STATUS_TONES } from "@/components/dashboard/requestStatusStyles";
import { formatDate } from "@/components/dashboard/formatDate";
import { DocumentUpload } from "@/components/DocumentUpload";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill, type Tone } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { DetailLayout, DetailList, LoadingBlock } from "@/components/app/DetailList";
import { describeApiError, isApiError } from "@/lib/api/errors";

const SERVICE_TONES: Record<ConciergeServiceStatus, Tone> = { pending: "neutral", in_progress: "orange", completed: "green" };

export default function ConciergeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [request, setRequest] = useState<ConciergeRequestItem | null>(null);
  const [services, setServices] = useState<ConciergeServiceItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getConciergeRequest(id)
      .then((data) => {
        if (!cancelled) setRequest(data);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(isApiError(caught) ? describeApiError(caught) : "We couldn't load this right now. Please try again shortly.");
        }
      });
    listConciergeServices(id)
      .then((data) => {
        if (!cancelled) setServices(data);
      })
      .catch(() => {
        // Services are supplementary on this page; fail quietly rather than
        // blocking the rest of the request.
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const fetchDocuments = useCallback(() => listConciergeDocuments(id), [id]);
  const uploadDocument = useCallback(
    (documentType: string, file: File, onProgress: (percent: number) => void) =>
      uploadConciergeDocument(id, documentType as ConciergeDocumentType, file, onProgress),
    [id]
  );

  return (
    <>
      <PageHeader
        back={{ href: "/concierge", label: "All requests" }}
        title={request ? request.deceased_name : "Concierge request"}
        actions={
          request && (
            <StatusPill tone={CONCIERGE_STATUS_TONES[request.status]}>{CONCIERGE_STATUS_LABELS[request.status]}</StatusPill>
          )
        }
      />
      <PageBody>
        {error ? (
          <FormError message={error} />
        ) : !request ? (
          <LoadingBlock />
        ) : (
          <DetailLayout
            main={
              <>
                <Card title="Services" titleId="services-heading">
                  {services === null ? (
                    <LoadingBlock className="h-[64px]" />
                  ) : (
                    <DataTable
                      caption="Services our team is coordinating"
                      columns={[
                        { header: "Service", cell: (service) => CONCIERGE_SERVICE_TYPE_LABELS[service.service_type] },
                        {
                          header: "Status",
                          className: "w-[160px]",
                          cell: (service) => (
                            <StatusPill tone={SERVICE_TONES[service.status]}>{CONCIERGE_SERVICE_STATUS_LABELS[service.status]}</StatusPill>
                          ),
                        },
                      ]}
                      rows={services}
                      getKey={(service) => service.id}
                      empty="Our team is reviewing your request and will begin coordinating shortly."
                    />
                  )}
                </Card>
                <DocumentUpload
                  documentTypeOptions={CONCIERGE_DOCUMENT_TYPE_OPTIONS}
                  fetchDocuments={fetchDocuments}
                  uploadDocument={uploadDocument}
                  copy={{
                    heading: "Documents",
                    description:
                      "Upload any documents that can help us support this case, such as a death certificate, permits, or identification. Take your time; there's no rush.",
                    typeFieldLabel: "Document type",
                    uploadButtonLabel: "Upload document",
                    uploadingLabel: "Uploading…",
                    emptyStateLabel: "No documents uploaded yet. Add one whenever you're ready.",
                    loadErrorLabel: "We couldn't load this right now. Please try again shortly.",
                    genericUploadErrorLabel: "We couldn't upload that just now. Please try again in a moment.",
                  }}
                />
              </>
            }
            side={
              <Card title="Details" titleId="details-heading">
                <DetailList
                  items={[
                    {
                      label: "Status",
                      value: (
                        <StatusPill tone={CONCIERGE_STATUS_TONES[request.status]}>{CONCIERGE_STATUS_LABELS[request.status]}</StatusPill>
                      ),
                    },
                    { label: "Date of death", value: formatDate(request.date_of_death) },
                    {
                      label: "Your relationship",
                      value:
                        request.relationship_to_member === "other"
                          ? request.relationship_other_description
                          : RELATIONSHIP_LABELS[request.relationship_to_member],
                    },
                    { label: "Requested", value: formatDate(request.created_at) },
                    {
                      label: "Our team",
                      value:
                        request.assigned_staff !== null
                          ? "A member of our team has been assigned to help with this."
                          : "Not assigned yet",
                    },
                    ...(request.decision_notes ? [{ label: "Notes from our team", value: request.decision_notes }] : []),
                  ]}
                />
              </Card>
            }
          />
        )}
      </PageBody>
    </>
  );
}
