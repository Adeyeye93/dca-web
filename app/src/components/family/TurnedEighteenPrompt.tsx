import { ButtonLink } from "@/components/app/Button";
import { useTranslations } from "next-intl";
import type { Dependent } from "@/lib/api/family";
import { Link } from "@/i18n/navigation";

interface TurnedEighteenPromptProps {
  dependent: Dependent;
  /** On the dependent's own page, removing happens in place. Elsewhere it links there. */
  onRemove?: () => void;
}

/**
 * For a dependent the backend flags `turned_18`. Adults can't stay on as
 * dependents, so the sponsor is gently asked to create their login or remove
 * them. They stay listed until one of those happens.
 */
export function TurnedEighteenPrompt({ dependent, onRemove }: TurnedEighteenPromptProps) {
  const t = useTranslations("Family.turned18");
  const name = dependent.first_name;
  const removeClass = "text-sm font-medium text-tone-orange underline underline-offset-2";
  return (
    <div className="flex flex-col gap-3 rounded-[4px] border border-[#f0dcc2] bg-tone-orange-bg px-4 py-3 text-sm leading-[1.5] text-ink">
      <p>{t("text", { name })}</p>
      <div className="flex flex-wrap items-center gap-4">
        <ButtonLink href={`/family/add?dependent=${encodeURIComponent(dependent.id)}`}>
          {t("create", { name })}
        </ButtonLink>
        {onRemove ? (
          <button type="button" onClick={onRemove} className={removeClass}>
            {t("remove")}
          </button>
        ) : (
          <Link href={`/family/dependents/${encodeURIComponent(dependent.id)}?confirm=remove`} className={removeClass}>
            {t("remove")}
          </Link>
        )}
      </div>
    </div>
  );
}
