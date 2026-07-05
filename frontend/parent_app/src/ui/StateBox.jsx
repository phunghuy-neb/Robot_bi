// Trạng thái vùng dữ liệu: loading / error (kèm thử lại) / empty — dùng chung mọi trang.
export default function StateBox({ state, loadingText, errorText, emptyText, emptyIcon = '🤖', onRetry }) {
  if (state === 'loading') {
    return (
      <div className="flex flex-col gap-2 py-4" aria-busy="true">
        <div className="h-4 w-2/3 animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-surface-2" />
        <span className="sr-only">{loadingText || 'Đang tải…'}</span>
      </div>
    );
  }
  if (state === 'error') {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl bg-err-soft px-4 py-3">
        <span className="text-sm font-medium text-err">{errorText || 'Không tải được dữ liệu.'}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-9 rounded-lg bg-surface px-3 text-sm font-semibold text-ink-2 hover:bg-surface-2"
          >
            Thử lại
          </button>
        )}
      </div>
    );
  }
  if (state === 'empty') {
    return (
      <div className="flex flex-col items-center gap-1 py-6 text-center">
        <span className="text-3xl" aria-hidden="true">{emptyIcon}</span>
        <span className="text-sm text-muted">{emptyText || 'Chưa có dữ liệu.'}</span>
      </div>
    );
  }
  return null;
}
