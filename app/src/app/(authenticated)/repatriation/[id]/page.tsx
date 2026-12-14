"use client";

import { use, useCallback, useEffect, useState } from "react";
import {
  getRepatriationRequest,
  listRepatriationDocuments,
  uploadRepatriationDocument,
  REPATRIATION_REASON_LABELS,
  REPATRIATION_DOCUMENT_TYPE_OPTIONS,
  type RepatriationDocumentType,
  type RepatriationRequestItem,
} from "@/lib/api/repatriation";
import { REPATRIATION_STATUS_STYLES } from "@/components/dashboard/requestStatusStyles";
import { formatDate } from "@/components/dashboard/formatDate";
import { DocumentUpload } from "@/components/DocumentUpload";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { StatusPill } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { DetailLayout, DetailList, LoadingBlock } from "@/components/app/DetailList";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function RepatriationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [request, setRequest] = useState<RepatriationRequestItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getRepatriationRequest(id)
      .then((data) => {
        if (!cancelled) setRequest(data);
      })
      .catch((caught) => {
        if (!cancelled) setError(isApiError(caught) ? describeApiError(caught) : "Couldn't load this request.");
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const fetchDocuments = useCallback(() => listRepatriationDocuments(id), [id]);
  const uploadDocument = useCallback(
    (documentType: string, file: File, onProgress: (percent: number) => void) =>
      uploadRepatriationDocument(id, documentType as RepatriationDocumentType, file, onProgress),
    [id]
  );

  const status = request ? REPATRIATION_STATUS_STYLES[request.status] : null;

  return (
    <>
      <PageHeader
        back={{ href: "/repatriation", label: "All requests" }}
        title={request ? `Repatriation to ${request.destination_country}` : "Repatriation request"}
        actions={status && <StatusPill tone={status.tone}>{status.label}</StatusPill>}
      />
      <PageBody>
        {error ? (
          <FormError message={error} />
        ) : !request || !status ? (
          <LoadingBlock />
        ) : (
          <DetailLayout
            main={
              <>
                {request.reason_detail && (
                  <Card title="About this request" titleId="reason-heading">
                    <p className="whitespace-pre-wrap text-sm leading-[1.6] text-ink">{request.reason_detail}</p>
                  </Card>
                )}
                <DocumentUpload
                  documentTypeOptions={REPATRIATION_DOCUMENT_TYPE_OPTIONS}
                  fetchDocuments={fetchDocuments}
                  uploadDocument={uploadDocument}
                  copy={{
                    heading: "Documents",
                    description: "Upload supporting documents for this request, such as your passport, ID, or a medical report.",
                    typeFieldLabel: "Document type",
                    uploadButtonLabel: "Upload document",
                    uploadingLabel: "Uploading…",
                    emptyStateLabel: "No documents uploaded yet.",
                    loadErrorLabel: "Couldn't load documents.",
                    genericUploadErrorLabel: "Upload failed. Please try again.",
                  }}
                />
              </>
            }
            side={
              <Card title="Details" titleId="details-heading">
                <DetailList
                  items={[
                    { label: "Status", value: <StatusPill tone={status.tone}>{status.label}</StatusPill> },
                    { label: "Destination", value: request.destination_country },
                    { label: "Reason", value: REPATRIATION_REASON_LABELS[request.reason] },
                    {
                      label: "Target travel date",
                      value: request.travel_target_date ? formatDate(request.travel_target_date) : "Not set",
                    },
                    { label: "Submitted", value: formatDate(request.created_at) },
                    { label: "Last updated", value: formatDate(request.updated_at) },
                    {
                      label: "Our team",
                      value: request.assigned_staff !== null ? "Assigned to a member of our team" : "Not assigned yet",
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
