import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useMe } from '../../hooks/useAuth'

interface IRequireAuthProps {
  children: ReactNode
}

// Пускает на страницу только авторизованного пользователя,
// остальных перенаправляет на вход с запоминанием исходного адреса
function RequireAuth({ children }: IRequireAuthProps) {
  const location = useLocation()
  const meQuery = useMe()

  // Пока проверяем токен через /api/me — ничего не рисуем
  if (meQuery.isPending) {
    return null
  }

  if (!meQuery.data) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}

export default RequireAuth