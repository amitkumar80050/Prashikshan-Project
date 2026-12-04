import { useState } from 'react';
import { Plus, MoreHorizontal, ArrowRight, ArrowLeft } from 'lucide-react';

/**
 * Enterprise Layout-only Kanban shell with keyboard accessible "Move To" alternative.
 * Consumer passes columns with { id, title, count, color, items: [{ id, title, subtitle, tags, priority }] }
 * No business logic is embedded in the shared shell.
 */
export default function KanbanBoardShell({
  columns = [],
  onAddCard,
  onColumnAction,
  onMoveCard,
  className = '',
}) {
  const [activeMenuCardId, setActiveMenuCardId] = useState(null);

  return (
    <div className={`flex gap-4 overflow-x-auto pb-4 scrollbar-thin ${className}`}>
      {columns.map((col, colIndex) => {
        const itemCount = col.count ?? col.items?.length ?? 0;
        const prevCol = colIndex > 0 ? columns[colIndex - 1] : null;
        const nextCol = colIndex < columns.length - 1 ? columns[colIndex + 1] : null;

        return (
          <div
            key={col.id}
            className="flex w-80 shrink-0 flex-col rounded-xl border border-ink-200 bg-ink-50/60 p-3.5 shadow-xs transition-colors dark:border-ink-800 dark:bg-ink-900/60"
          >
            {/* Column Header */}
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    col.color || 'bg-primary-500'
                  }`}
                />
                <h3 className="font-semibold text-xs text-ink-900 dark:text-white">
                  {col.title}
                </h3>
                <span className="rounded-full bg-ink-200/80 px-2 py-0.5 text-[10px] font-bold text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                  {itemCount}
                </span>
              </div>

              <div className="flex items-center gap-1">
                {onAddCard && (
                  <button
                    type="button"
                    onClick={() => onAddCard(col.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-400 hover:bg-ink-200/70 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-white transition"
                    title="Add item"
                    aria-label={`Add item to ${col.title}`}
                  >
                    <Plus size={14} />
                  </button>
                )}
                {onColumnAction && (
                  <button
                    type="button"
                    onClick={() => onColumnAction(col.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-400 hover:bg-ink-200/70 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-white transition"
                    aria-label={`Column actions for ${col.title}`}
                  >
                    <MoreHorizontal size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Column Items */}
            <div className="flex-1 space-y-2.5">
              {(col.items || []).map((item) => {
                const isMenuOpen = activeMenuCardId === item.id;

                return (
                  <div
                    key={item.id}
                    className="group relative rounded-xl border border-ink-200 bg-white p-3.5 text-xs shadow-xs transition-all duration-150 hover:shadow-card hover:border-ink-300 dark:border-ink-800 dark:bg-ink-800/90 dark:hover:border-ink-700"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-ink-900 dark:text-white">
                        {item.title}
                      </p>

                      {/* Accessible Keyboard Move Action */}
                      {onMoveCard && (
                        <div className="flex items-center gap-1 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          {prevCol && (
                            <button
                              type="button"
                              onClick={() => onMoveCard(item.id, col.id, prevCol.id)}
                              className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-700 dark:hover:text-white"
                              title={`Move left to ${prevCol.title}`}
                              aria-label={`Move card "${item.title}" to ${prevCol.title}`}
                            >
                              <ArrowLeft size={12} />
                            </button>
                          )}
                          {nextCol && (
                            <button
                              type="button"
                              onClick={() => onMoveCard(item.id, col.id, nextCol.id)}
                              className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-700 dark:hover:text-white"
                              title={`Move right to ${nextCol.title}`}
                              aria-label={`Move card "${item.title}" to ${nextCol.title}`}
                            >
                              <ArrowRight size={12} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {item.subtitle && (
                      <p className="mt-1 text-[11px] text-ink-500 dark:text-ink-400">
                        {item.subtitle}
                      </p>
                    )}

                    {item.tags && item.tags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {item.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="rounded-md border border-ink-200 bg-ink-50 px-1.5 py-0.5 text-[10px] font-medium text-ink-600 dark:border-ink-700 dark:bg-ink-700/60 dark:text-ink-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {(!col.items || col.items.length === 0) && (
                <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-ink-200 text-xs text-ink-400 dark:border-ink-800 dark:text-ink-500">
                  No cards in this column
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}