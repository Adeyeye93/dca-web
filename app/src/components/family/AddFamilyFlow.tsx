"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createDependent, removeDependent, type Dependent } from "@/lib/api/family";
import { DependentForm, type DependentFormValues } from "./DependentForm";
import { MemberLoginForm, type PersonBasics } from "./MemberLoginForm";

type Mode = "login" | "dependent";

interface AddFamilyFlowProps {
  initialMode: Mode;
  /**
   * A dependent who has turned 18 and is getting their own login. Their name
   * and date of birth are filled in, and once the login exists their
   * dependent record is closed so they aren't listed twice.
   */
  fromDependent?: Dependent | null;
}

/**
 * One screen for both kinds of family entry, so an under-18 date on the
 * login form (or an 18+ date on the dependent form) can switch over without
 * losing what was typed. The carried values stay in memory only. A date of
 * birth never goes into the URL.
 */
export function AddFamilyFlow({ initialMode, fromDependent = null }: AddFamilyFlowProps) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [carried, setCarried] = useState<Partial<DependentFormValues>>(
    fromDependent
      ? {
          first_name: fromDependent.first_name,
          last_name: fromDependent.last_name,
          date_of_birth: fromDependent.date_of_birth,
        }
      : {}
  );
  // Bumped on every switch so the newly shown form mounts fresh with the carried values.
  const [formKey, setFormKey] = useState(0);
  const [cleanupFailed, setCleanupFailed] = useState(false);

  function switchTo(next: Mode, values: Partial<DependentFormValues>) {
    setCarried(values);
    setMode(next);
    setFormKey((key) => key + 1);
  }

  async function handleLoginCreated() {
    if (fromDependent) {
      try {
        await removeDependent(fromDependent.id);
      } catch {
        setCleanupFailed(true);
        return;
      }
    }
    router.push("/dashboard");
  }

  async function handleDependentSubmit(values: Parameters<typeof createDependent>[0]) {
    await createDependent(values);
    router.push("/dashboard");
  }

  const dependentName = fromDependent ? fromDependent.first_name : null;

  if (cleanupFailed && fromDependent) {
    return (
      <main className="mx-auto flex max-w-lg flex-col gap-4 p-8">
        <h1 className="text-lg font-medium">{dependentName}&apos;s login is ready</h1>
        <p className="text-sm text-zinc-600">
          We couldn&apos;t take {dependentName} off your dependents list, so they may show up twice.
          Please remove their dependent record.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/family/dependents/${fromDependent.id}?confirm=remove`}
            className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
          >
            Remove dependent record
          </Link>
          <Link href="/dashboard" className="rounded border border-zinc-300 px-4 py-2 text-sm">
            Back to dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-lg flex-col gap-6 p-8">
      <Link href="/dashboard" className="text-sm text-zinc-500 underline underline-offset-2">
        ← Dashboard
      </Link>

      {mode === "login" ? (
        <>
          <div className="flex flex-col gap-1">
            <h1 className="text-lg font-medium">
              {dependentName ? `Create a login for ${dependentName}` : "Add a family member with a login"}
            </h1>
            <p className="text-sm text-zinc-600">
              For adults 18 or older. They&apos;ll get their own DCA login, and you can help manage
              their account with the permissions you choose below.
            </p>
            {!fromDependent && (
              <p className="text-sm text-zinc-600">
                Adding a child under 18?{" "}
                <button
                  type="button"
                  onClick={() => switchTo("dependent", carried)}
                  className="underline underline-offset-2"
                >
                  Add them as a dependent
                </button>{" "}
                instead. Children don&apos;t get a login.
              </p>
            )}
            {fromDependent && (
              <p className="mt-2 rounded border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
                {dependentName} has turned 18, so they need their own login to stay on your family.
                Once it&apos;s created, we&apos;ll take them off your dependents list.
              </p>
            )}
          </div>

          <MemberLoginForm
            key={formKey}
            initial={carried}
            onCreated={handleLoginCreated}
            onSwitchToDependent={(values: PersonBasics) => switchTo("dependent", values)}
          />
        </>
      ) : (
        <>
          <div className="flex flex-col gap-1">
            <h1 className="text-lg font-medium">Add a dependent</h1>
            <p className="text-sm text-zinc-600">
              For children under 18. Dependents don&apos;t get a login, email or password, and they
              don&apos;t take a seat on your Family plan.
            </p>
            <p className="text-sm text-zinc-600">
              Adding someone 18 or older?{" "}
              <button
                type="button"
                onClick={() => switchTo("login", carried)}
                className="underline underline-offset-2"
              >
                Create a login for them
              </button>{" "}
              instead.
            </p>
          </div>

          <DependentForm
            key={formKey}
            initial={carried}
            submitLabel="Add dependent"
            submittingLabel="Adding…"
            onSubmit={handleDependentSubmit}
            onSwitchToLogin={(values) => switchTo("login", values)}
          />
        </>
      )}
    </main>
  );
}
