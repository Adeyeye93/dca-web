import type { ReactNode } from "react";
import type { Tone } from "./Badge";

/** Tag colours for categories that have no meaning of their own: cycled by position. */
const CATEGORY_TONES: Tone[] = ["blue", "purple", "green", "orange", "red"];

export function toneForCategory<T extends string>(category: T, allCategories: readonly T[]): Tone {
  const index = allCategories.indexOf(category);
  return CATEGORY_TONES[(index < 0 ? 0 : index) % CATEGORY_TONES.length];
}

interface NoteCardProps {
  tags?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  /** The row under the rule at the bottom (the kit's author and date row). */
  footer?: ReactNode;
}

/** The kit's note card: tags, a title, grey text, and a footer row. */
export function NoteCard({ tags, title, children, footer }: NoteCardProps) {
  return (
    <article className="flex min-w-0 flex-col rounded-[4px] border border-line bg-white">
      <div className="flex flex-1 flex-col gap-3 p-4">
        {tags && <div className="flex flex-wrap gap-2">{tags}</div>}
        <h2 className="text-base font-medium leading-[1.5] text-ink">{title}</h2>
        {children && <div className="flex flex-col gap-2 text-sm leading-[1.5] text-muted">{children}</div>}
      </div>
      {footer && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm">{footer}</div>
      )}
    </article>
  );
}

/** The grid of note cards: three across on wide screens, as in the kit's Notes page. */
export function NoteGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">{children}</div>;
}
