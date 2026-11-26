export interface IQueryStatusProps {
  isPending: boolean
  isError: boolean
  error: Error | null
  pendingText?: string
  errorPrefix?: string
  onRetry?: () => void
}
