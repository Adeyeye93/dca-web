import { ButtonLink } from "@/components/app/Button";
import { useTranslations } from "next-intl";
import { Notice } from "@/components/app/Notice";

/**
 * For logins created before the 18+ rule, which have no date of birth on
 * file. /accounts/me/ lets them set it once.
 */
export function DateOfBirthPrompt() {
  const t = useTranslations("Dashboard.dateOfBirth");
  return (
    <Notice
      tone="orange"
      title={t("title")}
      action={
        <ButtonLink href="/account/date-of-birth" variant="secondary">
          {t("action")}
        </ButtonLink>
      }
    >
      {t("text")}
    </Notice>
  );
}
