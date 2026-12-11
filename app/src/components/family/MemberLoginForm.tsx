"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { DateOfBirthInput } from "@/components/DateOfBirthInput";
import { isMinorDateOfBirth } from "@/lib/ages";
import { formErrorsFrom, type ApiFieldErrors } from "@/lib/api/errors";
import { createFamilyMember } from "@/lib/api/family";

export interface PersonBasics {
  first_name: string;
  last_name: string;
  date_of_birth: string;
}

interface MemberLoginFormProps {
  initial?: Partial<PersonBasics>;
  /** Called after the login is created. */
  onCreated: () => Promise<void> | void;
  /** An under-18 date of birth offers the dependent form instead, with the name and date carried over. */
  onSwitchToDependent: (values: PersonBasics) => void;
}

/** A family member with their own login: adults 18+ only. */
export function MemberLoginForm({ initial, onCreated, onSwitchToDependent }: MemberLoginFormProps) {
  const [firstName, setFirstName] = useState(initial?.first_name ?? "");
  const [lastName, setLastName] = useState(initial?.last_name ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(initial?.date_of_birth ?? "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmsAdult, setConfirmsAdult] = useState(false);
  const [canManageAccountInfo, setCanManageAccountInfo] = useState(true);
  const [canUploadDocuments, setCanUploadDocuments] = useState(false);
  const [canMakePayments, setCanMakePayments] = useState(false);
  const [canRespondToVerification, setCanRespondToVerification] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      await createFamilyMember({
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        date_of_birth: dateOfBirth,
        confirms_adult: confirmsAdult,
        can_manage_account_info: canManageAccountInfo,
        can_upload_documents: canUploadDocuments,
        can_make_payments: canMakePayments,
        can_respond_to_verification: canRespondToVerification,
      });
    } catch (caught) {
      const errors = formErrorsFrom(caught);
      setFieldErrors(errors.fieldErrors);
      setFormError(errors.formError);
      setSubmitting(false);
      return;
    }
    // Outside the try: a failure in onCreated (e.g. tidying up a dependent
    // record) isn't a failure to create the login, and must not show as one.
    await onCreated();
    setSubmitting(false);
  }

  const dateOfBirthError = fieldErrors.date_of_birth?.[0];
  // The backend's own message wins once it has answered ("Under-18s can't
  // have a login. Add them as a dependent instead."). Before that, the same
  // offer appears as soon as an under-18 date is entered, so nobody types an
  // email and password for a child first.
  const isMinor = isMinorDateOfBirth(dateOfBirth);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          First name
          <input
            autoComplete="off"
            value={firstName}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setFirstName(event.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.first_name?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.first_name[0]}</span>
          )}
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Last name
          <input
            autoComplete="off"
            value={lastName}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setLastName(event.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.last_name?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.last_name[0]}</span>
          )}
        </label>
      </div>

      <div className="flex flex-col gap-1">
        <label className="flex flex-col gap-1 text-sm">
          Date of birth
          <DateOfBirthInput
            required
            value={dateOfBirth}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setDateOfBirth(event.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          />
        </label>
        {dateOfBirthError ? (
          <span className="text-xs text-red-600">{dateOfBirthError}</span>
        ) : isMinor ? (
          <span className="text-xs text-zinc-600">
            Under-18s can&apos;t have a login. Add them as a dependent instead.
          </span>
        ) : null}
        {isMinor && (
          <button
            type="button"
            onClick={() =>
              onSwitchToDependent({ first_name: firstName, last_name: lastName, date_of_birth: dateOfBirth })
            }
            className="mt-1 self-start rounded border border-zinc-300 px-3 py-1.5 text-xs font-medium"
          >
            Add {firstName.trim() || "them"} as a dependent
          </button>
        )}
      </div>

      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          type="email"
          required
          autoComplete="off"
          value={email}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)}
          className="rounded border border-zinc-300 px-3 py-2"
        />
        {fieldErrors.email?.[0] && <span className="text-xs text-red-600">{fieldErrors.email[0]}</span>}
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Password
        <input
          type="password"
          required
          autoComplete="new-password"
          value={password}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value)}
          className="rounded border border-zinc-300 px-3 py-2"
        />
        <span className="text-xs text-zinc-500">
          They can change this themselves after logging in for the first time.
        </span>
        {fieldErrors.password?.[0] && <span className="text-xs text-red-600">{fieldErrors.password[0]}</span>}
      </label>

      <fieldset className="flex flex-col gap-2 rounded border border-zinc-200 p-3">
        <legend className="px-1 text-xs font-medium uppercase tracking-wide text-zinc-500">
          What you can do for them
        </legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={canManageAccountInfo}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setCanManageAccountInfo(event.target.checked)}
          />
          Manage their account info
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={canUploadDocuments}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setCanUploadDocuments(event.target.checked)}
          />
          Upload documents on their behalf
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={canMakePayments}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setCanMakePayments(event.target.checked)}
          />
          Make payments on their behalf
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={canRespondToVerification}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setCanRespondToVerification(event.target.checked)}
          />
          Respond to verification requests for them
        </label>
      </fieldset>

      <div className="flex flex-col gap-1">
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            required
            checked={confirmsAdult}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setConfirmsAdult(event.target.checked)}
            className="mt-0.5"
          />
          I confirm this person is 18 or older
        </label>
        {fieldErrors.confirms_adult?.[0] && (
          <span className="text-xs text-red-600">{fieldErrors.confirms_adult[0]}</span>
        )}
      </div>

      {formError && <p className="text-sm text-red-600">{formError}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting ? "Adding…" : "Add family member"}
      </button>
    </form>
  );
}
