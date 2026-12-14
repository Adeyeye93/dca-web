"use client";

import { Suspense, use, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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

export default function DependentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={null}>
      <DependentDetail id={id} />
    </Suspense>
  );
}

function DependentDetail({ id }: { id: string }) {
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
          setLoadError(isApiError(caught) ? describeApiError(caught) : "Couldn't load this dependent.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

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
      setRemoveError(isApiError(caught) ? describeApiError(caught) : "Couldn't remove them. Please try again.");
      setRemoving(false);
    }
  }

  return (
    <>
      <PageHeader
        back={{ href: "/family", label: "Family" }}
        title={dependent ? `${dependent.first_name} ${dependent.last_name}`.trim() : "Dependent"}
        description={dependent ? `Dependent · Member ID ${dependent.member_id}` : undefined}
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
                <Card title="Details" titleId="details-heading">
                  <DependentForm initial={dependent} submitLabel="Save changes" submittingLabel="Saving…" onSubmit={handleSave} />
                </Card>
              }
              side={
                <Card title="Remove from family" titleId="remove-heading">
                  {confirmingRemove ? (
                    <div className="flex flex-col gap-4">
                      <p className="text-sm leading-[1.5] text-ink">
                        Remove {dependent.first_name} from your family? They won&apos;t be listed on your family anymore.
                        DCA keeps a record that they were.
                      </p>
                      <FormError message={removeError} />
                      <div className="flex flex-wrap gap-3">
                        <Button variant="danger" onClick={handleRemove} disabled={removing}>
                          {removing ? "Removing…" : `Remove ${dependent.first_name}`}
                        </Button>
                        <Button variant="secondary" onClick={() => setConfirmingRemove(false)} disabled={removing}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-start gap-4">
                      <p className="text-sm leading-[1.5] text-muted">
                        Take {dependent.first_name} off your family. You&apos;ll be asked to confirm.
                      </p>
                      <Button variant="secondary" onClick={() => setConfirmingRemove(true)}>
                        Remove from family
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
