import Icon from "../../../components/ui/Icon";

interface AdminPaginationControlsProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

export default function AdminPaginationControls({
  page,
  totalPages,
  total,
  onPageChange,
}: AdminPaginationControlsProps) {
  if (total === 0) return null;
  const safeTotalPages = Math.max(totalPages, 1);
  return (
    <nav
      aria-label="Verification list pages"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 dark:border-[#223250] dark:bg-[#111C2E]"
    >
      <p className="text-sm text-[#5B6B7C] dark:text-[#9FB0C3]">
        Page {page} of {safeTotalPages} · {total} total
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#CBD5E1] px-3 text-sm font-semibold text-[#0B1F33] disabled:opacity-50 dark:border-[#31445F] dark:text-[#E6EDF5]"
        >
          <Icon name="chevron_left" />
          Previous
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= safeTotalPages}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#CBD5E1] px-3 text-sm font-semibold text-[#0B1F33] disabled:opacity-50 dark:border-[#31445F] dark:text-[#E6EDF5]"
        >
          Next
          <Icon name="chevron_right" />
        </button>
      </div>
    </nav>
  );
}
