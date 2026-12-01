// src/components/UI/Pagination.jsx
import Icon from "./Icon";
import Bidi from "./Bidi";

function pageWindow(page, totalPages) {
  const pages = [];
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  for (let p = start; p <= end; p++) pages.push(p);
  return pages;
}

export default function Pagination({
  page,
  limit,
  total = 0,
  onPageChange,
  className = "",
}) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pages = pageWindow(page, totalPages);

  const go = (p) => onPageChange?.(Math.max(1, Math.min(totalPages, p)));

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-rule ${className}`}
    >
      <p className="text-xs text-muted tabular">
        <Bidi
          text={`صفحة ${page} من ${totalPages} · ${total} عنصر`}
        />
      </p>

      <div className="flex items-center gap-1">
        <button
          onClick={() => go(page - 1)}
          disabled={page <= 1}
          aria-label="الصفحة السابقة"
          className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-rule text-ink-2 hover:bg-sunken disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Icon name="chevronRight" size={16} />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            onClick={() => go(p)}
            aria-current={p === page ? "page" : undefined}
            className={`w-8 h-8 inline-flex items-center justify-center rounded-md text-xs tabular transition-colors ${
              p === page
                ? "bg-accent text-accent-fg font-semibold"
                : "border border-rule text-ink-2 hover:bg-sunken"
            }`}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => go(page + 1)}
          disabled={page >= totalPages}
          aria-label="الصفحة التالية"
          className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-rule text-ink-2 hover:bg-sunken disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Icon name="chevronLeft" size={16} />
        </button>
      </div>
    </div>
  );
}
