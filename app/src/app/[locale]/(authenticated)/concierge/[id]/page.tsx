"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/useLabels";
import {
  getConciergeRequest,
  listConciergeServices,
  listConciergeDocuments,
  uploadConciergeDocument,
  CONCIERGE_DOCUMENT_TYPES,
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
  const t = useTranslations("Requests");
  const labels = useLabels();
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
        if (!cancelled) setError(isApiError(caught) ? describeApiError(caught) : t("concierge.loadError"));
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
  }, [id, t]);

  const fetchDocuments = useCallback(() => listConciergeDocuments(id), [id]);
  const uploadDocument = useCallback(
    (documentType: string, file: File, onProgress: (percent: number) => void) =>
      uploadConciergeDocument(id, documentType as ConciergeDocumentType, file, onProgress),
    [id]
  );
  const documentTypeOptions = useMemo(
    () => CONCIERGE_DOCUMENT_TYPES.map((value) => ({ value, label: labels.conciergeDocument(value) })),
    [labels]
  );

  const status = request && (
    <StatusPill tone={CONCIERGE_STATUS_TONES[request.status]}>{labels.conciergeStatus(request.status)}</StatusPill>
  );

  return (
    <>
      <PageHeader
        back={{ href: "/concierge", label: t("allRequests") }}
        title={request ? <bdi>{request.deceased_name}</bdi> : t("concierge.fallbackTitle")}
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
                <Card title={t("concierge.services")} titleId="services-heading">
                  {services === null ? (
                    <LoadingBlock className="h-[64px]" />
                  ) : (
                    <DataTable
                      caption={t("concierge.servicesCaption")}
                      columns={[
                        { header: t("concierge.service"), cell: (service) => labels.serviceType(service.service_type) },
                        {
                          header: t("status"),
                          className: "w-[160px]",
                          cell: (service) => (
                            <StatusPill tone={SERVICE_TONES[service.status]}>{labels.serviceStatus(service.status)}</StatusPill>
                          ),
                        },
                      ]}
                      rows={services}
                      getKey={(service) => service.id}
                      empty={t("concierge.servicesEmpty")}
                    />
                  )}
                </Card>
                <DocumentUpload
                  documentTypeOptions={documentTypeOptions}
                  fetchDocuments={fetchDocuments}
                  uploadDocument={uploadDocument}
                  copy={{
                    heading: t("documents.heading"),
                    description: t("documents.conciergeDescription"),
                    typeFieldLabel: t("documents.typeLabel"),
                    uploadButtonLabel: t("documents.upload"),
                    uploadingLabel: t("documents.uploading"),
                    emptyStateLabel: t("documents.conciergeEmpty"),
                    loadErrorLabel: t("documents.conciergeLoadError"),
                    genericUploadErrorLabel: t("documents.conciergeUploadError"),
                  }}
                />
              </>
            }
            side={
              <Card title={t("details")} titleId="details-heading">
                <DetailList
                  items={[
                    { label: t("status"), value: status },
                    { label: t("concierge.dateOfDeath"), value: formatDate(request.date_of_death) },
                    {
                      label: t("concierge.yourRelationship"),
                      value:
                        request.relationship_to_member === "other"
                          ? <bdi>{request.relationship_other_description}</bdi>
                          : labels.conciergeRelationship(request.relationship_to_member),
                    },
                    { label: t("requested"), value: formatDate(request.created_at) },
                    {
                      label: t("ourTeam"),
                      value: request.assigned_staff !== null ? t("concierge.teamAssigned") : t("notAssigned"),
                    },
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
