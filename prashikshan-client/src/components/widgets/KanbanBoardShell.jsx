/**
 * Layout-only Kanban shell. Consumer passes columns; no drag/drop or
 * data logic here — that's wired in the feature module that uses this.
 */
export default function KanbanBoardShell({ columns = [] }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {columns.map((col) => (
        <div
          key={col.id}
          className="w-72 shrink-0 rounded-card border border-ink-100 bg-white p-3 dark:border-ink-800 dark:bg-ink-900"
        >
          <h3 className="mb-3 text-sm font-semibold">{col.title}</h3>
          <div className="space-y-2">
            {(col.items || []).map((item) => (
              <div
                key={item.id}
                className="rounded-card border border-ink-100 bg-ink-50 p-3 text-sm dark:border-ink-800 dark:bg-ink-800"
              >
                {item.title}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}