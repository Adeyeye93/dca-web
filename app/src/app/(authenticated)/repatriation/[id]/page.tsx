"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  getRepatriationRequest,
  listRepatriationDocuments,
  uploadRepatriationDocument,
  REPATRIATION_STATUS_LABELS,
  REPATRIATION_REASON_LABELS,
  REPATRIATION_DOCUMENT_TYPE_OPTIONS,
  type RepatriationDocumentType,
  type RepatriationRequestItem,
} from "@/lib/api/repatriation";
import { DocumentUpload } from "@/components/DocumentUpload";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function RepatriationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
        if (!cancelled) {
          setError(isApiError(caught) ? describeApiError(caught) : "Couldn't load this request.");
        }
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

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <Link href="/repatriation" className="text-sm text-zinc-500 underline underline-offset-2">
        ← All requests
      </Link>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {request && (
        <>
          <div>
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-medium">{request.destination_country}</h1>
              <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                {REPATRIATION_STATUS_LABELS[request.status]}
              </span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt className="text-zinc-500">Reason</dt>
              <dd>{REPATRIATION_REASON_LABELS[request.reason]}</dd>
              {request.reason_detail && (
                <>
                  <dt className="text-zinc-500">Details</dt>
                  <dd>{request.reason_detail}</dd>
                </>
              )}
              {request.travel_target_date && (
                <>
                  <dt className="text-zinc-500">Target travel date</dt>
                  <dd>{request.travel_target_date}</dd>
                </>
              )}
              {request.decision_notes !== undefined && request.decision_notes && (
                <>
                  <dt className="text-zinc-500">Staff notes</dt>
                  <dd>{request.decision_notes}</dd>
                </>
              )}
            </dl>
          </div>

          <DocumentUpload
            documentTypeOptions={REPATRIATION_DOCUMENT_TYPE_OPTIONS}
            fetchDocuments={fetchDocuments}
            uploadDocument={uploadDocument}
            copy={{
              heading: "Documents",
              description:
                "Upload supporting documents for this request — your passport, ID, or a medical report.",
              typeFieldLabel: "Document type",
              uploadButtonLabel: "Upload document",
              uploadingLabel: "Uploading…",
              emptyStateLabel: "No documents uploaded yet.",
              loadErrorLabel: "Couldn't load documents.",
              genericUploadErrorLabel: "Upload failed. Please try again.",
            }}
          />
        </>
      )}
    </main>
  );
}
