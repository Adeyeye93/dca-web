import Link from "next/link";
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
  return (
    <div
      className="flex flex-col gap-2 rounded border px-3 py-2.5 text-sm"
      style={{ backgroundColor: "#F5EBDA", borderColor: "#E4CFA6", color: "#5C4319" }}
    >
      <p>
        {name} has turned 18. Adults need their own DCA login to stay on your family. You can create a
        login for {name} now, or remove them from your family.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/family/add?dependent=${encodeURIComponent(dependent.id)}`}
          className="rounded px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: "#C0823F", color: "#0E262B" }}
        >
          Create {name}&apos;s login
        </Link>
        {onRemove ? (
          <button type="button" onClick={onRemove} className="text-xs underline underline-offset-2">
            Remove from family
          </button>
        ) : (
          <Link
            href={`/family/dependents/${encodeURIComponent(dependent.id)}?confirm=remove`}
            className="text-xs underline underline-offset-2"
          >
            Remove from family
          </Link>
        )}
      </div>
    </div>
  );
}
