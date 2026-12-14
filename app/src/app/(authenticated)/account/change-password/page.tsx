"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { changePassword } from "@/lib/api/accounts";
import { isApiError, type ApiFieldErrors } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button } from "@/components/app/Button";
import { Notice } from "@/components/app/Notice";
import { Field, FormError, INPUT_CLASS, fieldA11y } from "@/components/app/Form";

export default function ChangePasswordPage() {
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
          setFormError("Network error — check your connection and try again.");
        }
      } else {
        setFormError("Something went wrong. Please try again.");
      }
      setSubmitting(false);
    }
  }

  const currentError = fieldErrors.current_password?.[0];
  const newError = fieldErrors.new_password?.[0];

  return (
    <>
      <PageHeader title="Change password" description="Choose a new password for your DCA login." />
      <PageBody>
        <Notice tone="neutral">You&apos;ll be signed out afterwards and need to log in again with your new password.</Notice>
        <Card className="max-w-[520px]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Field label="Current password" htmlFor="current_password" error={currentError}>
              <input
                {...fieldA11y("current_password", currentError)}
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setCurrentPassword(event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="New password" htmlFor="new_password" error={newError}>
              <input
                {...fieldA11y("new_password", newError)}
                type="password"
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
                {submitting ? "Changing…" : "Change password"}
              </Button>
            </div>
          </form>
        </Card>
      </PageBody>
    </>
  );
}
