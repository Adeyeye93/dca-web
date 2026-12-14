"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button, ButtonLink } from "@/components/app/Button";
import { Notice } from "@/components/app/Notice";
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
  /** Shown above the form when the dependent being converted couldn't be loaded. */
  lookupError?: string | null;
}

/**
 * One screen for both kinds of family entry, so an under-18 date on the
 * login form (or an 18+ date on the dependent form) can switch over without
 * losing what was typed. The carried values stay in memory only. A date of
 * birth never goes into the URL.
 */
export function AddFamilyFlow({ initialMode, fromDependent = null, lookupError = null }: AddFamilyFlowProps) {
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
    router.push("/family");
  }

  async function handleDependentSubmit(values: Parameters<typeof createDependent>[0]) {
    await createDependent(values);
    router.push("/family");
  }

  const dependentName = fromDependent ? fromDependent.first_name : null;

  if (cleanupFailed && fromDependent) {
    return (
      <>
        <PageHeader back={{ href: "/family", label: "Family" }} title={`${dependentName}'s login is ready`} />
        <PageBody>
          <Notice
            tone="orange"
            action={
              <div className="flex flex-wrap gap-3">
                <ButtonLink href={`/family/dependents/${fromDependent.id}?confirm=remove`}>Remove dependent record</ButtonLink>
                <ButtonLink href="/family" variant="secondary">
                  Back to family
                </ButtonLink>
              </div>
            }
          >
            We couldn&apos;t take {dependentName} off your dependents list, so they may show up twice. Please remove their
            dependent record.
          </Notice>
        </PageBody>
      </>
    );
  }

  return mode === "login" ? (
    <>
      <PageHeader
        back={{ href: "/family", label: "Family" }}
        title={dependentName ? `Create a login for ${dependentName}` : "Add a family member with a login"}
        description="For adults 18 or older. They'll get their own DCA login, and you can help manage their account with the permissions you choose."
      />
      <PageBody>
        {lookupError && (
          <Notice tone="red" role="alert">
            We couldn&apos;t load that dependent ({lookupError}). You can still add a family member below.
          </Notice>
        )}
        {fromDependent ? (
          <Notice tone="blue">
            {dependentName} has turned 18, so they need their own login to stay on your family. Once it&apos;s created,
            we&apos;ll take them off your dependents list.
          </Notice>
        ) : (
          <Notice
            tone="neutral"
            action={
              <Button variant="secondary" onClick={() => switchTo("dependent", carried)}>
                Add a dependent instead
              </Button>
            }
          >
            Adding a child under 18? Add them as a dependent instead. Children don&apos;t get a login.
          </Notice>
        )}
        <Card className="max-w-[760px]">
          <MemberLoginForm
            key={formKey}
            initial={carried}
            onCreated={handleLoginCreated}
            onSwitchToDependent={(values: PersonBasics) => switchTo("dependent", values)}
          />
        </Card>
      </PageBody>
    </>
  ) : (
    <>
      <PageHeader
        back={{ href: "/family", label: "Family" }}
        title="Add a dependent"
        description="For children under 18. Dependents don't get a login, email or password, and they don't take a seat on your Family plan."
      />
      <PageBody>
        <Notice
          tone="neutral"
          action={
            <Button variant="secondary" onClick={() => switchTo("login", carried)}>
              Create a login instead
            </Button>
          }
        >
          Adding someone 18 or older? Create a login for them instead.
        </Notice>
        <Card className="max-w-[760px]">
          <DependentForm
            key={formKey}
            initial={carried}
            submitLabel="Add dependent"
            submittingLabel="Adding…"
            onSubmit={handleDependentSubmit}
            onSwitchToLogin={(values) => switchTo("login", values)}
          />
        </Card>
      </PageBody>
    </>
  );
}
