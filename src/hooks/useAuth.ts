import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import api, { clearAuthToken, getAuthToken, setAuthToken, toApiError } from '../utils/apiClient'
import type { IAuthResponse, ILoginPayload, IUser, IRegisterPayload } from '../types/user'

// Текущий пользователь: запрос выполняется только если в localStorage есть токен
export function useMe() {
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        const { data } = await api.get<IUser>('/api/me')
        return data
      } catch (error) {
        throw toApiError(error)
      }
    },
    enabled: getAuthToken() !== null,
    retry: false,
    staleTime: Infinity,
  })
}

// Успех авторизации: сохраняем токен, кладём пользователя в кэш и обновляем корзину
function useAuthSuccess() {
  const queryClient = useQueryClient()

  return (data: IAuthResponse) => {
    setAuthToken(data.token)
    queryClient.setQueryData(['me'], data.user)
    void queryClient.invalidateQueries({ queryKey: ['cart'] })
  }
}

export function useLogin() {
  const onAuthSuccess = useAuthSuccess()

  return useMutation<IAuthResponse, Error, ILoginPayload>({
    mutationFn: async (payload) => {
      try {
        const { data } = await api.post<IAuthResponse>('/api/login', payload)
        return data
      } catch (error) {
        throw toApiError(error)
      }
    },
    onSuccess: onAuthSuccess,
  })
}

export function useRegister() {
  const onAuthSuccess = useAuthSuccess()

  return useMutation<IAuthResponse, Error, IRegisterPayload>({
    mutationFn: async (payload) => {
      try {
        const { data } = await api.post<IAuthResponse>('/api/register', payload)
        return data
      } catch (error) {
        throw toApiError(error)
      }
    },
    onSuccess: onAuthSuccess,
  })
}

// Выход: удаляем токен и локальные данные пользователя и корзины
export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return () => {
    clearAuthToken()
    queryClient.setQueryData(['me'], null)
    queryClient.removeQueries({ queryKey: ['cart'] })
    navigate('/login')
  }
}