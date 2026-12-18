"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/useLabels";
import {
  getRepatriationRequest,
  listRepatriationDocuments,
  uploadRepatriationDocument,
  REPATRIATION_DOCUMENT_TYPES,
  type RepatriationDocumentType,
  type RepatriationRequestItem,
} from "@/lib/api/repatriation";
import { REPATRIATION_STATUS_TONES } from "@/components/dashboard/requestStatusStyles";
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
  const t = useTranslations("Requests");
  const labels = useLabels();
  const [request, setRequest] = useState<RepatriationRequestItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getRepatriationRequest(id)
      .then((data) => {
        if (!cancelled) setRequest(data);
      })
      .catch((caught) => {
        if (!cancelled) setError(isApiError(caught) ? describeApiError(caught) : t("loadOneError"));
      });
    return () => {
      cancelled = true;
    };
  }, [id, t]);

  const fetchDocuments = useCallback(() => listRepatriationDocuments(id), [id]);
  const uploadDocument = useCallback(
    (documentType: string, file: File, onProgress: (percent: number) => void) =>
      uploadRepatriationDocument(id, documentType as RepatriationDocumentType, file, onProgress),
    [id]
  );
  const documentTypeOptions = useMemo(
    () => REPATRIATION_DOCUMENT_TYPES.map((value) => ({ value, label: labels.repatriationDocument(value) })),
    [labels]
  );

  const status = request && (
    <StatusPill tone={REPATRIATION_STATUS_TONES[request.status]}>{labels.repatriationStatus(request.status)}</StatusPill>
  );

  return (
    <>
      <PageHeader
        back={{ href: "/repatriation", label: t("allRequests") }}
        title={request ? t("repatriation.titleTo", { country: request.destination_country }) : t("repatriation.fallbackTitle")}
        actions={status}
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
                {request.reason_detail && (
                  <Card title={t("repatriation.about")} titleId="reason-heading">
                    <p dir="auto" className="whitespace-pre-wrap text-sm leading-[1.6] text-ink">{request.reason_detail}</p>
                  </Card>
                )}
                <DocumentUpload
                  documentTypeOptions={documentTypeOptions}
                  fetchDocuments={fetchDocuments}
                  uploadDocument={uploadDocument}
                  copy={{
                    heading: t("documents.heading"),
                    description: t("documents.repatriationDescription"),
                    typeFieldLabel: t("documents.typeLabel"),
                    uploadButtonLabel: t("documents.upload"),
                    uploadingLabel: t("documents.uploading"),
                    emptyStateLabel: t("documents.repatriationEmpty"),
                    loadErrorLabel: t("documents.repatriationLoadError"),
                    genericUploadErrorLabel: t("documents.repatriationUploadError"),
                  }}
                />
              </>
            }
            side={
              <Card title={t("details")} titleId="details-heading">
                <DetailList
                  items={[
                    { label: t("status"), value: status },
                    { label: t("repatriation.destination"), value: <bdi>{request.destination_country}</bdi> },
                    { label: t("repatriation.reason"), value: labels.repatriationReason(request.reason) },
                    {
                      label: t("repatriation.targetDate"),
                      value: request.travel_target_date ? formatDate(request.travel_target_date) : t("notSet"),
                    },
                    { label: t("submitted"), value: formatDate(request.created_at) },
                    { label: t("lastUpdated"), value: formatDate(request.updated_at) },
                    { label: t("ourTeam"), value: request.assigned_staff !== null ? t("assigned") : t("notAssigned") },
                    ...(request.decision_notes ? [{ label: t("teamNotes"), value: <bdi>{request.decision_notes}</bdi> }] : []),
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
