"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import { changePassword } from "@/lib/api/accounts";
import { isApiError, type ApiFieldErrors } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button } from "@/components/app/Button";
import { Notice } from "@/components/app/Notice";
import { Field, FormError, INPUT_CLASS, fieldA11y } from "@/components/app/Form";
import { useRouter } from "@/i18n/navigation";

export default function ChangePasswordPage() {
  const t = useTranslations("Account.password");
  const tError = useTranslations("Errors");
  const { logout } = useAuth();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      await changePassword(currentPassword, newPassword);
      // The backend just blacklisted every outstanding refresh token for
      // this user, including this session's — the current access token
      // would otherwise keep working until it happens to expire, then fail
      // silently on its next refresh. Log out proactively right now so
      // this reads as an expected next step, not a mysterious logout later.
      //
      // logout() flips shared auth status while this page's own
      // (authenticated) layout is still mounted, and that layout has its
      // own "redirect to /login if unauthenticated" effect — it races our
      // own router.push below and can win, stripping the query string.
      // sessionStorage survives regardless of which URL lands, so the
      // banner doesn't depend on winning that race.
      try {
        sessionStorage.setItem("dca:passwordChanged", "1");
      } catch {
        // Best-effort only — the query param below still covers most cases.
      }
      await logout();
      router.push("/login?passwordChanged=1");
    } catch (caught) {
      if (isApiError(caught)) {
        if (caught.kind === "field") {
          setFieldErrors(caught.errors);
        } else if (caught.kind === "detail") {
          setFormError(caught.detail);
        } else {
          setFormError(tError("network"));
        }
      } else {
        setFormError(tError("generic"));
      }
      setSubmitting(false);
    }
  }

  const currentError = fieldErrors.current_password?.[0];
  const newError = fieldErrors.new_password?.[0];

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <PageBody>
        <Notice tone="neutral">{t("notice")}</Notice>
        <Card className="max-w-[520px]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Field label={t("current")} htmlFor="current_password" error={currentError}>
              <input
                {...fieldA11y("current_password", currentError)}
                type="password"
                dir="ltr"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setCurrentPassword(event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label={t("new")} htmlFor="new_password" error={newError}>
              <input
                {...fieldA11y("new_password", newError)}
                type="password"
                dir="ltr"
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setNewPassword(event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <FormError message={formError} />
            <div>
              <Button type="submit" disabled={submitting}>
                {submitting ? t("submitting") : t("submit")}
              </Button>
            </div>
          </form>
        </Card>
      </PageBody>
    </>
  );
}
