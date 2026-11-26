import type { IQueryStatusProps } from '../../types/queryStatus'
import './QueryStatus.css'

function QueryStatus({
  isPending,
  isError,
  error,
  pendingText = 'Загрузка…',
  errorPrefix = 'Не удалось загрузить данные',
  onRetry,
}: IQueryStatusProps) {
  if (isPending) {
    return (
      <p className="query-status" role="status">
        {pendingText}
      </p>
    )
  }

  if (isError) {
    return (
      <div className="query-status">
        <p className="query-status__error" role="alert">
          {errorPrefix}: {error?.message}
        </p>
        {onRetry && (
          <button type="button" className="query-status__retry" onClick={onRetry}>
            Повторить
          </button>
        )}
      </div>
    )
  }

  return null
}

export default QueryStatus
