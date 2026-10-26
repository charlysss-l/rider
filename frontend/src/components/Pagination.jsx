export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const handlePrev = () => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) onPageChange(currentPage + 1);
  };

  const getPageItems = () => {
    const items = [];
    const showRange = 1;

    items.push(1);

    if (currentPage - showRange > 2) {
      items.push("...");
    }

    for (
      let i = Math.max(2, currentPage - showRange);
      i <= Math.min(totalPages - 1, currentPage + showRange);
      i++
    ) {
      items.push(i);
    }

    if (currentPage + showRange < totalPages - 1) {
      items.push("...");
    }

    if (totalPages > 1) {
      items.push(totalPages);
    }

    return items;
  };

  const pageItems = getPageItems();

  const navBtn =
    "px-3 py-1.5 rounded-lg text-sm font-medium text-muted hover:bg-page hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors";

  return (
    <div className="flex items-center justify-center gap-1 mt-4">
      <button onClick={handlePrev} disabled={currentPage === 1} className={navBtn}>
        Prev
      </button>

      {pageItems.map((item, index) =>
        item === "..." ? (
          <span key={`ellipsis-${index}`} className="px-2 text-sm text-muted select-none">
            ...
          </span>
        ) : (
          <button
            key={item}
            onClick={() => onPageChange(item)}
            className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
              item === currentPage
                ? "bg-brand-500 text-white"
                : "text-muted hover:bg-page hover:text-ink"
            }`}
          >
            {item}
          </button>
        )
      )}

      <button onClick={handleNext} disabled={currentPage === totalPages} className={navBtn}>
        Next
      </button>
    </div>
  );
}
