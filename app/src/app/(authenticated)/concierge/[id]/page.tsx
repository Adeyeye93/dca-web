"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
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
} from "@/lib/api/concierge";
import { DocumentUpload } from "@/components/DocumentUpload";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function ConciergeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
          setError(
            isApiError(caught)
              ? describeApiError(caught)
              : "We couldn't load this right now. Please try again shortly."
          );
        }
      });
    listConciergeServices(id)
      .then((data) => {
        if (!cancelled) setServices(data);
      })
      .catch(() => {
        // Services are a secondary, supplementary display on this page —
        // fail quietly rather than blocking the rest of the detail view.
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
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <Link href="/concierge" className="text-sm text-zinc-500 underline underline-offset-2">
        ← All requests
      </Link>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {request && (
        <>
          <div>
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-medium">{request.deceased_name}</h1>
              <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                {CONCIERGE_STATUS_LABELS[request.status]}
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt className="text-zinc-500">Date of death</dt>
              <dd>{request.date_of_death}</dd>
              <dt className="text-zinc-500">Relationship</dt>
              <dd>
                {request.relationship_to_member === "other"
                  ? request.relationship_other_description
                  : RELATIONSHIP_LABELS[request.relationship_to_member]}
              </dd>
              {request.decision_notes !== undefined && request.decision_notes && (
                <>
                  <dt className="text-zinc-500">Staff notes</dt>
                  <dd>{request.decision_notes}</dd>
                </>
              )}
            </dl>
            {request.assigned_staff !== null && (
              <p className="mt-3 text-sm text-zinc-600">
                A member of our team has been assigned to help with this.
              </p>
            )}
          </div>

          <div>
            <h2 className="text-base font-semibold text-zinc-900">Services</h2>
            {services && services.length === 0 && (
              <p className="mt-1 text-sm text-zinc-500">
                Our team is reviewing your request and will begin coordinating shortly.
              </p>
            )}
            {services && services.length > 0 && (
              <ul className="mt-2 flex flex-col gap-2">
                {services.map((service) => (
                  <li
                    key={service.id}
                    className="flex items-center justify-between rounded border border-zinc-200 px-3 py-2 text-sm"
                  >
                    <span>{CONCIERGE_SERVICE_TYPE_LABELS[service.service_type]}</span>
                    <span className="text-zinc-500">
                      {CONCIERGE_SERVICE_STATUS_LABELS[service.status]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <DocumentUpload
            documentTypeOptions={CONCIERGE_DOCUMENT_TYPE_OPTIONS}
            fetchDocuments={fetchDocuments}
            uploadDocument={uploadDocument}
            copy={{
              heading: "Documents",
              description:
                "Upload any documents that can help us support this case — a death certificate, permits, or identification. Take your time; there's no rush.",
              typeFieldLabel: "Document type",
              uploadButtonLabel: "Upload document",
              uploadingLabel: "Uploading…",
              emptyStateLabel: "No documents uploaded yet — add one whenever you're ready.",
              loadErrorLabel: "We couldn't load this right now. Please try again shortly.",
              genericUploadErrorLabel: "We couldn't upload that just now. Please try again in a moment.",
            }}
          />
        </>
      )}
    </main>
  );
}
