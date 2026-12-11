"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { setMyDateOfBirth } from "@/lib/api/accounts";
import { formErrorsFrom, type ApiFieldErrors } from "@/lib/api/errors";
import { formatDateOfBirth } from "@/lib/ages";
import { DateOfBirthInput } from "@/components/DateOfBirthInput";

/**
 * The member's own screen, so it's one of the few places a date of birth may
 * be shown. It can be set once, for a login from before the 18+ rule. After
 * that, only DCA staff can change it.
 */
export default function DateOfBirthPage() {
  const { user, updateUser } = useAuth();
  const router = useRouter();
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      updateUser(await setMyDateOfBirth(dateOfBirth));
      router.push("/dashboard");
    } catch (caught) {
      const errors = formErrorsFrom(caught);
      setFieldErrors(errors.fieldErrors);
      setFormError(errors.formError);
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 p-8">
      <Link href="/dashboard" className="text-sm text-zinc-500 underline underline-offset-2">
        ← Dashboard
      </Link>

      <div>
        <h1 className="text-lg font-medium">Your date of birth</h1>
        <p className="text-sm text-zinc-600">
          DCA logins are for adults 18 or older. Only you can see your date of birth here.
        </p>
      </div>

      {user?.date_of_birth ? (
        <div className="flex flex-col gap-2 text-sm">
          <p>
            On file: <span className="font-medium">{formatDateOfBirth(user.date_of_birth)}</span>
          </p>
          <p className="text-zinc-600">If this is wrong, contact DCA and we&apos;ll correct it.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            Date of birth
            <DateOfBirthInput
              required
              autoComplete="bday"
              value={dateOfBirth}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setDateOfBirth(event.target.value)}
              className="rounded border border-zinc-300 px-3 py-2"
            />
            {fieldErrors.date_of_birth?.[0] ? (
              <span className="text-xs text-red-600">{fieldErrors.date_of_birth[0]}</span>
            ) : (
              <span className="text-xs text-zinc-500">
                Please check it carefully. You can only set it once. After that, DCA has to correct it
                for you.
              </span>
            )}
          </label>

          {formError && <p className="text-sm text-red-600">{formError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {submitting ? "Saving…" : "Save date of birth"}
          </button>
        </form>
      )}
    </main>
  );
}
