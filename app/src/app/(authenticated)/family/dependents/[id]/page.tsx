"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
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
    router.push("/dashboard");
  }

  async function handleRemove() {
    if (!dependent) return;
    setRemoving(true);
    setRemoveError(null);
    try {
      await removeDependent(dependent.id);
      router.push("/dashboard");
    } catch (caught) {
      setRemoveError(isApiError(caught) ? describeApiError(caught) : "Couldn't remove them. Please try again.");
      setRemoving(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-lg flex-col gap-6 p-8">
      <Link href="/dashboard" className="text-sm text-zinc-500 underline underline-offset-2">
        ← Dashboard
      </Link>

      {loadError ? (
        <p className="text-sm text-red-600">{loadError}</p>
      ) : !dependent ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : (
        <>
          <div>
            <h1 className="text-lg font-medium">
              {dependent.first_name} {dependent.last_name}
            </h1>
            <p className="text-sm text-zinc-600">Dependent · Member ID {dependent.member_id}</p>
          </div>

          {dependent.turned_18 && (
            <TurnedEighteenPrompt dependent={dependent} onRemove={() => setConfirmingRemove(true)} />
          )}

          <DependentForm
            initial={dependent}
            submitLabel="Save changes"
            submittingLabel="Saving…"
            onSubmit={handleSave}
          />

          <section className="flex flex-col gap-3 border-t border-zinc-200 pt-4">
            {confirmingRemove ? (
              <>
                <p className="text-sm">
                  Remove {dependent.first_name} from your family? They won&apos;t be listed on your family
                  anymore. DCA keeps a record that they were.
                </p>
                {removeError && <p className="text-sm text-red-600">{removeError}</p>}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleRemove}
                    disabled={removing}
                    className="rounded bg-red-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                  >
                    {removing ? "Removing…" : `Remove ${dependent.first_name}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingRemove(false)}
                    disabled={removing}
                    className="rounded border border-zinc-300 px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingRemove(true)}
                className="self-start text-sm text-red-700 underline underline-offset-2"
              >
                Remove from your family
              </button>
            )}
          </section>
        </>
      )}
    </main>
  );
}
