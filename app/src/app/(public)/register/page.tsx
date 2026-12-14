"use client";

import { Suspense, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthShell, AuthUnderline } from "@/components/auth/AuthShell";
import { DateOfBirthInput } from "@/components/DateOfBirthInput";
import { useAuth } from "@/context/AuthContext";
import { enrollInOrganization } from "@/lib/api/organizations";
import { isApiError, type ApiFieldErrors } from "@/lib/api/errors";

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
          setFormError("Network error — check your connection and try again.");
        }
      } else {
        setFormError("Something went wrong. Please try again.");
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
      eyebrow="Join DCA"
      title="Create your account"
      subtitle="Set up your membership to start accessing DCA support."
      asideHeading={
        <>
          Wherever life takes you, your community comes <AuthUnderline>too.</AuthUnderline>
        </>
      }
      asideText="Join a network built for members navigating a new place while staying connected to the people and responsibilities that matter back home."
    >
      {joinOrgName && (
        <p className="auth-notice auth-notice-info">
          Registering will also add you to <strong>{joinOrgName}</strong>.
        </p>
      )}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <div className="auth-row">
          <Field label="First name" htmlFor="first_name" errors={fieldErrors.first_name}>
            <input
              {...fieldProps("first_name")}
              required
              autoComplete="given-name"
              value={form.first_name}
              onChange={updateField("first_name")}
            />
          </Field>
          <Field label="Last name" htmlFor="last_name" errors={fieldErrors.last_name}>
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
          label="Date of birth"
          htmlFor="date_of_birth"
          hint="You need to be 18 or older to join DCA. You can add children to your family once you're signed in."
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

        <Field label="Email" htmlFor="email" errors={fieldErrors.email}>
          <input
            {...fieldProps("email")}
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={updateField("email")}
          />
        </Field>

        <Field label="Password" htmlFor="password" errors={fieldErrors.password}>
          <input
            {...fieldProps("password")}
            type="password"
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
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link href={loginHref}>Sign in</Link>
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
