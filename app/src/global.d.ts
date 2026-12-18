import type { routing } from "@/i18n/routing";
import type messages from "../messages/en.json";

// Typed translations: a key missing from the English file, or a wrong
// placeholder name, is a type error rather than a blank on screen.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
