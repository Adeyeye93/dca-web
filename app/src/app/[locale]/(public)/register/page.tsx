"use client";

import { Suspense, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { AuthShell, AuthUnderline } from "@/components/auth/AuthShell";
import { useTranslations } from "next-intl";
import { DateOfBirthInput } from "@/components/DateOfBirthInput";
import { useAuth } from "@/context/AuthContext";
import { enrollInOrganization } from "@/lib/api/organizations";
import { isApiError, type ApiFieldErrors } from "@/lib/api/errors";
import { Link, useRouter } from "@/i18n/navigation";

interface RegisterForm {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
}

const initialForm: RegisterForm = {
  email: "",
  password: "",
  first_name: "",
  last_name: "",
  date_of_birth: "",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const t = useTranslations("Auth.register");
  const tError = useTranslations("Errors");
  const { register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const joinCode = searchParams.get("join");
  const joinOrgName = searchParams.get("org");
  const loginHref = joinCode
    ? `/login?${new URLSearchParams({ join: joinCode, ...(joinOrgName ? { org: joinOrgName } : {}) }).toString()}`
    : "/login";
  const [form, setForm] = useState<RegisterForm>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateField(field: keyof RegisterForm) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      await register(form);
      if (joinCode) {
        try {
          await enrollInOrganization(joinCode);
          router.push("/dashboard?joined=1");
        } catch {
          router.push("/dashboard?joinError=1");
        }
      } else {
        router.push("/dashboard");
      }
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
    } finally {
      setSubmitting(false);
    }
  }

  // Wires each input to its message, so screen readers announce the error.
  function fieldProps(field: keyof RegisterForm) {
    const hasError = Boolean(fieldErrors[field]?.[0]);
    return {
      id: field,
      "aria-invalid": hasError || undefined,
      "aria-describedby": hasError || field === "date_of_birth" ? `${field}-message` : undefined,
      className: "auth-input",
    };
  }

  return (
    <AuthShell
      eyebrow={t("eyebrow")}
      title={t("title")}
      subtitle={t("subtitle")}
      asideHeading={t.rich("asideHeading", { underline: (chunks) => <AuthUnderline>{chunks}</AuthUnderline> })}
      asideText={t("asideText")}
    >
      {joinOrgName && (
        <p className="auth-notice auth-notice-info">
          {t.rich("joinNotice", {
            organization: joinOrgName,
            strong: (chunks) => (
              <strong>
                <bdi>{chunks}</bdi>
              </strong>
            ),
          })}
        </p>
      )}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <div className="auth-row">
          <Field label={t("firstName")} htmlFor="first_name" errors={fieldErrors.first_name}>
            <input
              {...fieldProps("first_name")}
              required
              autoComplete="given-name"
              value={form.first_name}
              onChange={updateField("first_name")}
            />
          </Field>
          <Field label={t("lastName")} htmlFor="last_name" errors={fieldErrors.last_name}>
            <input
              {...fieldProps("last_name")}
              required
              autoComplete="family-name"
              value={form.last_name}
              onChange={updateField("last_name")}
            />
          </Field>
        </div>

        <Field
          label={t("dateOfBirth")}
          htmlFor="date_of_birth"
          hint={t("dateOfBirthHint")}
          errors={fieldErrors.date_of_birth}
        >
          <DateOfBirthInput
            {...fieldProps("date_of_birth")}
            required
            autoComplete="bday"
            value={form.date_of_birth}
            onChange={updateField("date_of_birth")}
          />
        </Field>

        <Field label={t("email")} htmlFor="email" errors={fieldErrors.email}>
          <input
            {...fieldProps("email")}
            type="email"
            dir="ltr"
            required
            autoComplete="email"
            value={form.email}
            onChange={updateField("email")}
          />
        </Field>

        <Field label={t("password")} htmlFor="password" errors={fieldErrors.password}>
          <input
            {...fieldProps("password")}
            type="password"
            dir="ltr"
            required
            autoComplete="new-password"
            value={form.password}
            onChange={updateField("password")}
          />
        </Field>

        {formError && (
          <p role="alert" className="auth-notice auth-notice-error">
            {formError}
          </p>
        )}

        <button type="submit" disabled={submitting} className="auth-submit">
          {submitting ? t("submitting") : t("submit")}
        </button>
      </form>

      <p className="auth-switch">
        {t("haveAccount")} <Link href={loginHref}>{t("signIn")}</Link>
      </p>
    </AuthShell>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  errors,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  errors?: string[];
  children: ReactNode;
}) {
  const error = errors?.[0];
  return (
    <div className="auth-field">
      <label htmlFor={htmlFor} className="auth-label">
        {label}
      </label>
      {children}
      {error ? (
        <span id={`${htmlFor}-message`} className="auth-field-error">
          {error}
        </span>
      ) : (
        hint && (
          <span id={`${htmlFor}-message`} className="auth-hint">
            {hint}
          </span>
        )
      )}
    </div>
  );
}
