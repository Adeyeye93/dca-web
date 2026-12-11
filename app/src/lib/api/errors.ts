export interface ApiFieldErrors {
  [field: string]: string[];
}

export interface ApiDetailError {
  detail: string;
  code?: string;
}

export type ApiError =
  | { kind: "field"; errors: ApiFieldErrors }
  | { kind: "detail"; detail: string; code?: string }
  | { kind: "network" };

/**
 * Django REST Framework has no custom exception handler, so every non-2xx
 * response is either `{detail, code?}` (auth/permission/throttle) or a plain
 * validation-error object like `{field: ["msg"]}` / `{non_field_errors: [...]}`.
 */
export async function parseApiError(response: Response): Promise<ApiError> {
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return { kind: "network" };
  }

  if (data && typeof data === "object" && "detail" in data) {
    const { detail, code } = data as ApiDetailError;
    return { kind: "detail", detail, code };
  }

  if (data && typeof data === "object") {
    return { kind: "field", errors: data as ApiFieldErrors };
  }

  return { kind: "network" };
}

export function isApiError(value: unknown): value is ApiError {
  if (typeof value !== "object" || value === null || !("kind" in value)) {
    return false;
  }
  const kind = (value as { kind: unknown }).kind;
  return kind === "field" || kind === "detail" || kind === "network";
}

export function describeApiError(error: ApiError): string {
  if (error.kind === "network") {
    return "Network error — check your connection and try again.";
  }
  if (error.kind === "detail") {
    return error.detail;
  }
  const [firstMessage] = Object.values(error.errors)[0] ?? [];
  return firstMessage ?? "Please check the form and try again.";
}

/**
 * Splits anything a form submit threw into per-field messages and one
 * form-level message. DRF's non_field_errors go to the form-level message,
 * so they aren't lost under a key no input renders.
 */
export function formErrorsFrom(caught: unknown): { fieldErrors: ApiFieldErrors; formError: string | null } {
  if (!isApiError(caught)) {
    return { fieldErrors: {}, formError: "Something went wrong. Please try again." };
  }
  if (caught.kind === "field") {
    const { non_field_errors: nonFieldErrors, ...fieldErrors } = caught.errors;
    return { fieldErrors, formError: nonFieldErrors?.[0] ?? null };
  }
  if (caught.kind === "detail") {
    return { fieldErrors: {}, formError: caught.detail };
  }
  return { fieldErrors: {}, formError: "Network error — check your connection and try again." };
}
