"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button, ButtonLink } from "@/components/app/Button";
import { Notice } from "@/components/app/Notice";
import { createDependent, removeDependent, type Dependent } from "@/lib/api/family";
import { DependentForm, type DependentFormValues } from "./DependentForm";
import { MemberLoginForm, type PersonBasics } from "./MemberLoginForm";
import { useRouter } from "@/i18n/navigation";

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
  const t = useTranslations("Family.add");
  const tForm = useTranslations("Family.dependentForm");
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
        <PageHeader back={{ href: "/family", label: t("back") }} title={t("cleanupTitle", { name: dependentName ?? "" })} />
        <PageBody>
          <Notice
            tone="orange"
            action={
              <div className="flex flex-wrap gap-3">
                <ButtonLink href={`/family/dependents/${fromDependent.id}?confirm=remove`}>{t("removeRecord")}</ButtonLink>
                <ButtonLink href="/family" variant="secondary">
                  {t("backToFamily")}
                </ButtonLink>
              </div>
            }
          >
            {t("cleanupText", { name: dependentName ?? "" })}
          </Notice>
        </PageBody>
      </>
    );
  }

  return mode === "login" ? (
    <>
      <PageHeader
        back={{ href: "/family", label: t("back") }}
        title={dependentName ? t("loginTitleFor", { name: dependentName }) : t("loginTitle")}
        description={t("loginDescription")}
      />
      <PageBody>
        {lookupError && (
          <Notice tone="red" role="alert">
            {t("lookupError", { message: lookupError })}
          </Notice>
        )}
        {fromDependent ? (
          <Notice tone="blue">
            {t("fromDependent", { name: dependentName ?? "" })}
          </Notice>
        ) : (
          <Notice
            tone="neutral"
            action={
              <Button variant="secondary" onClick={() => switchTo("dependent", carried)}>
                {t("addDependentInstead")}
              </Button>
            }
          >
            {t("childNotice")}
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
        back={{ href: "/family", label: t("back") }}
        title={t("dependentTitle")}
        description={t("dependentDescription")}
      />
      <PageBody>
        <Notice
          tone="neutral"
          action={
            <Button variant="secondary" onClick={() => switchTo("login", carried)}>
              {t("createLoginInstead")}
            </Button>
          }
        >
          {t("adultNotice")}
        </Notice>
        <Card className="max-w-[760px]">
          <DependentForm
            key={formKey}
            initial={carried}
            submitLabel={tForm("add")}
            submittingLabel={tForm("adding")}
            onSubmit={handleDependentSubmit}
            onSwitchToLogin={(values) => switchTo("login", values)}
          />
        </Card>
      </PageBody>
    </>
  );
}
