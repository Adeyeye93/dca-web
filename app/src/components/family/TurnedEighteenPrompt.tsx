import Link from "next/link";
import { ButtonLink } from "@/components/app/Button";
import type { Dependent } from "@/lib/api/family";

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
  const name = dependent.first_name;
  const removeClass = "text-sm font-medium text-tone-orange underline underline-offset-2";
  return (
    <div className="flex flex-col gap-3 rounded-[4px] border border-[#f0dcc2] bg-tone-orange-bg px-4 py-3 text-sm leading-[1.5] text-ink">
      <p>
        {name} has turned 18. Adults need their own DCA login to stay on your family. You can create a login for{" "}
        {name} now, or remove them from your family.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <ButtonLink href={`/family/add?dependent=${encodeURIComponent(dependent.id)}`}>
          Create {name}&apos;s login
        </ButtonLink>
        {onRemove ? (
          <button type="button" onClick={onRemove} className={removeClass}>
            Remove from family
          </button>
        ) : (
          <Link href={`/family/dependents/${encodeURIComponent(dependent.id)}?confirm=remove`} className={removeClass}>
            Remove from family
          </Link>
        )}
      </div>
    </div>
  );
}
