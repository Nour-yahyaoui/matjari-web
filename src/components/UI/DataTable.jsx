// src/components/UI/DataTable.jsx
import { Card, EmptyState, ErrorState, Skeleton } from "./Card";
import Bidi from "./Bidi";

/**
 * Data table with honest states: header, loading skeleton (matching row
 * height), empty state with CTA, error state with retry, and hover/focus rows.
 */
export default function DataTable({
  columns,
  rows,
  loading = false,
  error = null,
  emptyText = "لا توجد بيانات",
  emptyIcon = "inbox",
  emptyAction,
  onRetry,
  className = "",
  rowKey = (row, i) => row.id ?? i,
}) {
  return (
    <Card className={`overflow-hidden ${className}`}>
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-rule bg-surface-2/60">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-xs font-semibold text-muted whitespace-nowrap ${
                    col.align === "left" ? "text-start" : "text-end"
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 5 }).map((_, r) => (
                <tr key={`sk-${r}`} className="border-b border-rule-soft">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      <Skeleton variant="row" className="w-full max-w-[200px]" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading && error && (
              <tr>
                <td colSpan={columns.length} className="p-0">
                  <ErrorState
                    description={error}
                    onRetry={onRetry}
                  />
                </td>
              </tr>
            )}

            {!loading && !error && rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="p-0">
                  <EmptyState
                    icon={emptyIcon}
                    title={emptyText}
                    action={emptyAction}
                  />
                </td>
              </tr>
            )}

            {!loading && !error &&
              rows.map((row, i) => (
                <tr
                  key={rowKey(row, i)}
                  className="border-b border-rule-soft last:border-0 hover:bg-surface-2/60 transition-colors"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3 text-ink-2 whitespace-nowrap ${
                        col.align === "left" ? "text-start" : "text-end"
                      } ${col.numeric ? "tabular" : ""}`}
                    >
                      {col.render ? col.render(row) : <Bidi text={row[col.key]} />}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
