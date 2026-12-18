"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { currentLocale } from "@/i18n/runtime";
import { CalendarDays, Users } from "lucide-react";
import {
  listSeminars,
  registerForSeminar,
  unregisterFromSeminar,
  type Seminar,
} from "@/lib/api/immigrantEducation";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Button } from "@/components/app/Button";
import { Tag } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { NoteCard, NoteGrid } from "@/components/app/NoteCard";

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString(currentLocale(), {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function SeminarsPage() {
  const t = useTranslations("Education.seminars");
  const tError = useTranslations("Errors");
  const [seminars, setSeminars] = useState<Seminar[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    listSeminars()
      .then((data) => {
        if (!cancelled) setSeminars(data.results);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(isApiError(caught) ? describeApiError(caught) : t("loadError"));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  async function handleToggleRegistration(seminar: Seminar) {
    setPendingId(seminar.id);
    setActionErrors((prev) => ({ ...prev, [seminar.id]: "" }));
    try {
      if (seminar.is_registered) {
        await unregisterFromSeminar(seminar.id);
        setSeminars((prev) =>
          prev?.map((item) =>
            item.id === seminar.id
              ? { ...item, is_registered: false, registration_count: Math.max(0, item.registration_count - 1) }
              : item
          ) ?? null
        );
      } else {
        await registerForSeminar(seminar.id);
        setSeminars((prev) =>
          prev?.map((item) =>
            item.id === seminar.id
              ? { ...item, is_registered: true, registration_count: item.registration_count + 1 }
              : item
          ) ?? null
        );
      }
    } catch (caught) {
      setActionErrors((prev) => ({
        ...prev,
        [seminar.id]: isApiError(caught) ? describeApiError(caught) : tError("generic"),
      }));
    } finally {
      setPendingId(null);
    }
  }

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <PageBody>
        {error ? (
          <FormError message={error} />
        ) : seminars === null ? (
          <LoadingBlock />
        ) : seminars.length === 0 ? (
          <p className="text-sm text-muted">{t("empty")}</p>
        ) : (
          <NoteGrid>
            {seminars.map((seminar) => {
              const isCancelled = seminar.status === "cancelled";
              const pending = pendingId === seminar.id;
              return (
                <NoteCard
                  key={seminar.id}
                  tags={
                    <>
                      <Tag tone={isCancelled ? "neutral" : "blue"}>
                        <CalendarDays size={12} className="me-1.5" aria-hidden="true" />
                        {formatDate(seminar.starts_at)}
                      </Tag>
                      {isCancelled && <Tag tone="red">{t("cancelled")}</Tag>}
                      {seminar.is_registered && !isCancelled && <Tag tone="green">{t("registered")}</Tag>}
                    </>
                  }
                  title={<bdi>{seminar.title}</bdi>}
                  footer={
                    <>
                      <span className="inline-flex items-center gap-1.5 text-muted">
                        <Users size={14} aria-hidden="true" />
                        {t("count", { count: seminar.registration_count })}
                      </span>
                      {!isCancelled && (
                        <Button
                          variant={seminar.is_registered ? "secondary" : "primary"}
                          onClick={() => handleToggleRegistration(seminar)}
                          disabled={pending}
                          aria-label={
                            seminar.is_registered
                              ? t("unregisterFrom", { title: seminar.title })
                              : t("registerFor", { title: seminar.title })
                          }
                        >
                          {pending ? t("saving") : seminar.is_registered ? t("unregister") : t("register")}
                        </Button>
                      )}
                    </>
                  }
                >
                  {seminar.description && <p dir="auto" className="line-clamp-4">{seminar.description}</p>}
                  {actionErrors[seminar.id] && (
                    <p className="text-xs text-tone-red" role="alert">
                      {actionErrors[seminar.id]}
                    </p>
                  )}
                </NoteCard>
              );
            })}
          </NoteGrid>
        )}
      </PageBody>
    </>
  );
}
