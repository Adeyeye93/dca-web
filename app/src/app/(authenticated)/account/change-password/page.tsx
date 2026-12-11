"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { changePassword } from "@/lib/api/accounts";
import { isApiError, type ApiFieldErrors } from "@/lib/api/errors";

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

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 p-8">
      <Link href="/dashboard" className="text-sm text-zinc-500 underline underline-offset-2">
        ← Dashboard
      </Link>

      <div>
        <h1 className="text-lg font-medium">Change password</h1>
        <p className="text-sm text-zinc-600">
          You&apos;ll be signed out afterward and need to log in again with your new password.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Current password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setCurrentPassword(event.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.current_password?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.current_password[0]}</span>
          )}
        </label>

        <label className="flex flex-col gap-1 text-sm">
          New password
          <input
            type="password"
            required
            autoComplete="new-password"
            value={newPassword}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setNewPassword(event.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.new_password?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.new_password[0]}</span>
          )}
        </label>

        {formError && <p className="text-sm text-red-600">{formError}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {submitting ? "Changing…" : "Change password"}
        </button>
      </form>
    </main>
  );
}
