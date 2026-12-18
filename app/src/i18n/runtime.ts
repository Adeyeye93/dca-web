/**
 * The visitor's language and the translated fallback error messages, for
 * code that runs outside React components: the API client, the error
 * helpers and date formatting.
 *
 * I18nBridge sets this on every render, in the browser only. On the server
 * one module is shared by many requests at once, so it keeps the English
 * defaults there. That's safe because the data these helpers handle is only
 * ever loaded in the browser.
 */
interface I18nRuntime {
  locale: string;
  errors: { network: string; generic: string; checkForm: string };
}

let runtime: I18nRuntime = {
  locale: "en",
  errors: {
    network: "Network error. Check your connection and try again.",
    generic: "Something went wrong. Please try again.",
    checkForm: "Please check the form and try again.",
  },
};

export function setI18nRuntime(next: I18nRuntime): void {
  if (typeof window !== "undefined") {
    runtime = next;
  }
}

export function currentLocale(): string {
  return runtime.locale;
}

export function fallbackErrorText(key: keyof I18nRuntime["errors"]): string {
  return runtime.errors[key];
}
