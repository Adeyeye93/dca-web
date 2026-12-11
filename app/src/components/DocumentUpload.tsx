"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { env } from "@/lib/config/env";
import { describeApiError, isApiError } from "@/lib/api/errors";

export interface UploadedDocument {
  id: string;
  document_type: string;
  file: string;
  uploaded_by: number;
  created_at: string;
}

interface DocumentTypeOption {
  value: string;
  label: string;
}

interface DocumentUploadCopy {
  heading: string;
  description?: string;
  typeFieldLabel: string;
  uploadButtonLabel: string;
  uploadingLabel: string;
  emptyStateLabel: string;
  loadErrorLabel: string;
  genericUploadErrorLabel: string;
}

interface DocumentUploadProps {
  documentTypeOptions: DocumentTypeOption[];
  fetchDocuments: () => Promise<UploadedDocument[]>;
  uploadDocument: (
    documentType: string,
    file: File,
    onProgress: (percent: number) => void
  ) => Promise<UploadedDocument>;
  copy: DocumentUploadCopy;
}

/**
 * Shared by Repatriation and Concierge request-detail pages. Each caller
 * supplies its own document_type choices, its own fetch/upload calls
 * (already bound to a specific request id), and its own copy — Concierge's
 * copy is intentionally calmer/plainer than Repatriation's, per the tone
 * guidance established for that module.
 */
export function DocumentUpload({
  documentTypeOptions,
  fetchDocuments,
  uploadDocument,
  copy,
}: DocumentUploadProps) {
  const [documents, setDocuments] = useState<UploadedDocument[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [documentType, setDocumentType] = useState(documentTypeOptions[0]?.value ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchDocuments()
      .then((docs) => {
        if (!cancelled) setDocuments(docs);
      })
      .catch((caught) => {
        if (!cancelled) {
          setLoadError(isApiError(caught) ? describeApiError(caught) : copy.loadErrorLabel);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [fetchDocuments, copy.loadErrorLabel]);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setUploadError(null);
    try {
      const created = await uploadDocument(documentType, file, setProgress);
      setDocuments((prev) => [created, ...(prev ?? [])]);
      setFile(null);
    } catch (caught) {
      setUploadError(
        isApiError(caught) ? describeApiError(caught) : copy.genericUploadErrorLabel
      );
    } finally {
      setUploading(false);
    }
  }

  function labelFor(value: string): string {
    return documentTypeOptions.find((option) => option.value === value)?.label ?? value;
  }

  // The backend has returned this as both an absolute URL and (per its own
  // source) a host-relative path depending on view context — handle both
  // rather than assuming one, since prefixing an already-absolute URL
  // produces a broken double-origin link.
  function resolveFileUrl(file: string): string {
    return /^https?:\/\//.test(file) ? file : `${env.djangoOrigin}${file}`;
  }

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold text-zinc-900">{copy.heading}</h2>
        {copy.description && <p className="mt-1 text-sm text-zinc-600">{copy.description}</p>}
      </div>

      <form onSubmit={handleUpload} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-col gap-1 text-sm">
          {copy.typeFieldLabel}
          <select
            value={documentType}
            onChange={(event: ChangeEvent<HTMLSelectElement>) => setDocumentType(event.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          >
            {documentTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          File
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              setFile(event.target.files?.[0] ?? null)
            }
            className="text-sm"
          />
        </label>

        <button
          type="submit"
          disabled={!file || uploading}
          className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {uploading ? `${copy.uploadingLabel} ${progress}%` : copy.uploadButtonLabel}
        </button>
      </form>

      {uploadError && <p className="text-sm text-red-600">{uploadError}</p>}
      {loadError && <p className="text-sm text-red-600">{loadError}</p>}

      {documents && documents.length === 0 && !loadError && (
        <p className="text-sm text-zinc-500">{copy.emptyStateLabel}</p>
      )}

      {documents && documents.length > 0 && (
        <ul className="flex flex-col gap-2">
          {documents.map((document) => (
            <li
              key={document.id}
              className="flex items-center justify-between rounded border border-zinc-200 px-3 py-2 text-sm"
            >
              <a
                href={resolveFileUrl(document.file)}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-zinc-900 underline underline-offset-2"
              >
                {labelFor(document.document_type)}
              </a>
              <span className="text-zinc-500">
                {new Date(document.created_at).toLocaleDateString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
