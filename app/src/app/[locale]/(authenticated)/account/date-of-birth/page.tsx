"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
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
import { useRouter } from "@/i18n/navigation";

/**
 * The member's own screen, so it's one of the few places a date of birth may
 * be shown. It can be set once, for a login from before the 18+ rule. After
 * that, only DCA staff can change it.
 */
export default function DateOfBirthPage() {
  const t = useTranslations("Account.dateOfBirth");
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
        title={t("title")}
        description={t("description")}
      />
      <PageBody>
        <Card className="max-w-[520px]">
          {user?.date_of_birth ? (
            <>
              <DetailList items={[{ label: t("onFile"), value: formatDateOfBirth(user.date_of_birth) }]} />
              <p className="text-sm text-muted">{t("contact")}</p>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <Field
                label={t("label")}
                htmlFor="date_of_birth"
                error={dobError}
                hint={t("hint")}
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
                  {submitting ? t("saving") : t("submit")}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </PageBody>
    </>
  );
}
