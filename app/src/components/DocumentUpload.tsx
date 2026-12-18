"use client";

import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from "react";
import { FileText, Upload } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/app/Card";
import { Button } from "@/components/app/Button";
import { DataTable } from "@/components/app/DataTable";
import { Field, FormError, INPUT_CLASS } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { formatDate } from "@/components/dashboard/formatDate";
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
  const idPrefix = useId();
  const t = useTranslations("Requests.documents");
  const tCommon = useTranslations("Common");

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
    <Card title={copy.heading} titleId={`${idPrefix}-heading`}>
      {copy.description && <p className="-mt-2 text-sm leading-[1.5] text-muted">{copy.description}</p>}

      <form onSubmit={handleUpload} className="flex flex-col gap-4 rounded-[4px] border border-line bg-canvas p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label={copy.typeFieldLabel} htmlFor={`${idPrefix}-type`}>
            <select
              id={`${idPrefix}-type`}
              value={documentType}
              onChange={(event: ChangeEvent<HTMLSelectElement>) => setDocumentType(event.target.value)}
              className={INPUT_CLASS}
            >
              {documentTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("file")} htmlFor={`${idPrefix}-file`} hint={t("fileHint")}>
            <input
              id={`${idPrefix}-file`}
              type="file"
              accept="image/*,application/pdf"
              aria-describedby={`${idPrefix}-file-message`}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setFile(event.target.files?.[0] ?? null)}
              className="w-full text-sm text-muted file:me-3 file:cursor-pointer file:rounded-[4px] file:border file:border-solid file:border-ink file:bg-white file:px-3 file:py-2 file:text-sm file:font-medium file:text-ink hover:file:bg-wash"
            />
          </Field>
        </div>
        {uploading && (
          <div className="flex items-center gap-3" role="status" aria-live="polite">
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-wash">
              <span className="block h-full rounded-full bg-ink transition-[width]" style={{ width: `${progress}%` }} />
            </span>
            <span className="text-xs text-muted">{progress}%</span>
          </div>
        )}
        <div>
          <Button type="submit" icon={Upload} disabled={!file || uploading}>
            {uploading ? copy.uploadingLabel : copy.uploadButtonLabel}
          </Button>
        </div>
      </form>

      <FormError message={uploadError} />

      {loadError ? (
        <FormError message={loadError} />
      ) : documents === null ? (
        <LoadingBlock className="h-[64px]" />
      ) : (
        <DataTable
          caption={t("caption")}
          columns={[
            {
              header: t("document"),
              cell: (document) => (
                <a
                  href={resolveFileUrl(document.file)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-ink underline underline-offset-2"
                >
                  <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
                  {labelFor(document.document_type)}
                  <span className="sr-only"> {tCommon("opensInNewTab")}</span>
                </a>
              ),
            },
            { header: t("uploaded"), className: "w-[150px] whitespace-nowrap", cell: (document) => formatDate(document.created_at) },
          ]}
          rows={documents}
          getKey={(document) => document.id}
          empty={copy.emptyStateLabel}
        />
      )}
    </Card>
  );
}
