import { ButtonLink } from "@/components/app/Button";
import { Notice } from "@/components/app/Notice";

/**
 * For logins created before the 18+ rule, which have no date of birth on
 * file. /accounts/me/ lets them set it once.
 */
export function DateOfBirthPrompt() {
  return (
    <Notice
      tone="orange"
      title="Please add your date of birth"
      action={
        <ButtonLink href="/account/date-of-birth" variant="secondary">
          Add date of birth
        </ButtonLink>
      }
    >
      DCA logins are for adults 18 or older, and we don&apos;t have yours on file yet.
    </Notice>
  );
}
