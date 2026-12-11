import Link from "next/link";

/**
 * For logins created before the 18+ rule, which have no date of birth on
 * file. /accounts/me/ lets them set it once.
 */
export function DateOfBirthPrompt() {
  return (
    <div
      className="flex flex-col gap-2 rounded border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      style={{ backgroundColor: "#FFFFFF", borderColor: "#E0D8C3" }}
    >
      <p className="text-sm" style={{ color: "#1E2A2C" }}>
        Please add your date of birth. DCA logins are for adults 18 or older, and we don&apos;t have
        yours on file yet.
      </p>
      <Link
        href="/account/date-of-birth"
        className="shrink-0 self-start rounded px-3 py-1.5 text-sm font-semibold sm:self-auto"
        style={{ backgroundColor: "#C0823F", color: "#0E262B" }}
      >
        Add date of birth
      </Link>
    </div>
  );
}
