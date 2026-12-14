"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { setMyDateOfBirth } from "@/lib/api/accounts";
import { formErrorsFrom, type ApiFieldErrors } from "@/lib/api/errors";
import { formatDateOfBirth } from "@/lib/ages";
import { DateOfBirthInput } from "@/components/DateOfBirthInput";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button } from "@/components/app/Button";
import { DetailList } from "@/components/app/DetailList";
import { Field, FormError, INPUT_CLASS, fieldA11y } from "@/components/app/Form";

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

  const dobError = fieldErrors.date_of_birth?.[0];

  return (
    <>
      <PageHeader
        title="Date of birth"
        description="DCA logins are for adults 18 or older. Only you can see your date of birth here."
      />
      <PageBody>
        <Card className="max-w-[520px]">
          {user?.date_of_birth ? (
            <>
              <DetailList items={[{ label: "On file", value: formatDateOfBirth(user.date_of_birth) }]} />
              <p className="text-sm text-muted">If this is wrong, contact DCA and we&apos;ll correct it.</p>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <Field
                label="Date of birth"
                htmlFor="date_of_birth"
                error={dobError}
                hint="Please check it carefully. You can only set it once. After that, DCA has to correct it for you."
              >
                <DateOfBirthInput
                  {...fieldA11y("date_of_birth", dobError, true)}
                  required
                  autoComplete="bday"
                  value={dateOfBirth}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => setDateOfBirth(event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <FormError message={formError} />
              <div>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Saving…" : "Save date of birth"}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </PageBody>
    </>
  );
}
