import type { ReactNode } from "react";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** Extra classes for this column's cells, e.g. a fixed width. */
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getKey: (row: T) => string;
  /** Read out to screen readers; not shown. */
  caption: string;
  /** Shown instead of the table when there are no rows. */
  empty: ReactNode;
}

/**
 * The kit's table: a grey header strip, then each row as its own bordered
 * strip with 12px between rows. A real <table>, so screen readers announce
 * rows and columns. Scrolls sideways on narrow screens, as the kit's does.
 */
export function DataTable<T>({ columns, rows, getKey, caption, empty }: DataTableProps<T>) {
  if (rows.length === 0) {
    return <div className="rounded-[4px] border border-dashed border-line px-4 py-6 text-sm text-muted">{empty}</div>;
  }
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="-my-3 w-full min-w-[560px] border-separate border-spacing-y-3 text-start text-sm leading-[1.5]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th
                key={column.header}
                scope="col"
                className={`border-y border-line bg-canvas p-3 text-start font-normal text-muted ${
                  index === 0 ? "rounded-s-[4px] border-s" : ""
                } ${index === columns.length - 1 ? "rounded-e-[4px] border-e" : ""} ${column.className ?? ""}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getKey(row)}>
              {columns.map((column, index) => (
                <td
                  key={column.header}
                  // The first column is the row's name, in ink; the rest are grey details.
                  className={`border-y border-line bg-white px-3 py-2.5 align-middle ${
                    index === 0 ? "min-w-[200px] rounded-s-[4px] border-s text-ink" : "text-muted"
                  } ${index === columns.length - 1 ? "rounded-e-[4px] border-e" : ""} ${column.className ?? ""}`}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
