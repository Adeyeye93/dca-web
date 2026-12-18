"use client";

import { Suspense, use, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { DependentForm } from "@/components/family/DependentForm";
import { TurnedEighteenPrompt } from "@/components/family/TurnedEighteenPrompt";
import {
  getDependent,
  removeDependent,
  updateDependent,
  type Dependent,
  type DependentPayload,
} from "@/lib/api/family";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button } from "@/components/app/Button";
import { FormError } from "@/components/app/Form";
import { DetailLayout, LoadingBlock } from "@/components/app/DetailList";
import { useRouter } from "@/i18n/navigation";

export default function DependentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={null}>
      <DependentDetail id={id} />
    </Suspense>
  );
}

function DependentDetail({ id }: { id: string }) {
  const t = useTranslations("Family.dependentPage");
  const tForm = useTranslations("Family.dependentForm");
  const tCommon = useTranslations("Common");
  const tAdd = useTranslations("Family.add");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [dependent, setDependent] = useState<Dependent | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // `?confirm=remove` opens straight onto the removal step (from the
  // dashboard's "Remove" link on a turned-18 prompt).
  const [confirmingRemove, setConfirmingRemove] = useState(searchParams.get("confirm") === "remove");
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getDependent(id)
      .then((data) => {
        if (!cancelled) setDependent(data);
      })
      .catch((caught) => {
        if (!cancelled) {
          setLoadError(isApiError(caught) ? describeApiError(caught) : t("loadError"));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id, t]);

  async function handleSave(values: DependentPayload) {
    if (!dependent) return;
    // Only what changed: re-sending the unchanged date of birth of someone
    // who has turned 18 would fail the under-18 check and block a name fix.
    const changes: Partial<DependentPayload> = {};
    for (const field of ["first_name", "last_name", "date_of_birth", "relationship"] as const) {
      if (values[field] !== dependent[field]) {
        Object.assign(changes, { [field]: values[field] });
      }
    }
    if (Object.keys(changes).length > 0) {
      await updateDependent(dependent.id, changes);
    }
    router.push("/family");
  }

  async function handleRemove() {
    if (!dependent) return;
    setRemoving(true);
    setRemoveError(null);
    try {
      await removeDependent(dependent.id);
      router.push("/family");
    } catch (caught) {
      setRemoveError(isApiError(caught) ? describeApiError(caught) : t("removeError"));
      setRemoving(false);
    }
  }

  return (
    <>
      <PageHeader
        back={{ href: "/family", label: tAdd("back") }}
        title={dependent ? <bdi>{`${dependent.first_name} ${dependent.last_name}`.trim()}</bdi> : t("fallbackTitle")}
        description={dependent ? t("description", { id: dependent.member_id }) : undefined}
      />
      <PageBody>
        {loadError ? (
          <FormError message={loadError} />
        ) : !dependent ? (
          <LoadingBlock />
        ) : (
          <>
            {dependent.turned_18 && (
              <TurnedEighteenPrompt dependent={dependent} onRemove={() => setConfirmingRemove(true)} />
            )}
            <DetailLayout
              main={
                <Card title={t("details")} titleId="details-heading">
                  <DependentForm initial={dependent} submitLabel={tForm("save")} submittingLabel={tForm("saving")} onSubmit={handleSave} />
                </Card>
              }
              side={
                <Card title={t("removeTitle")} titleId="remove-heading">
                  {confirmingRemove ? (
                    <div className="flex flex-col gap-4">
                      <p className="text-sm leading-[1.5] text-ink">
                        {t("removeConfirm", { name: dependent.first_name })}
                      </p>
                      <FormError message={removeError} />
                      <div className="flex flex-wrap gap-3">
                        <Button variant="danger" onClick={handleRemove} disabled={removing}>
                          {removing ? t("removing") : t("removeButton", { name: dependent.first_name })}
                        </Button>
                        <Button variant="secondary" onClick={() => setConfirmingRemove(false)} disabled={removing}>
                          {tCommon("cancel")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-start gap-4">
                      <p className="text-sm leading-[1.5] text-muted">
                        {t("removeIntro", { name: dependent.first_name })}
                      </p>
                      <Button variant="secondary" onClick={() => setConfirmingRemove(true)}>
                        {t("removeTitle")}
                      </Button>
                    </div>
                  )}
                </Card>
              }
            />
          </>
        )}
      </PageBody>
    </>
  );
}
