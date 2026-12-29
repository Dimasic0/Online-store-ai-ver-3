import { useQuery } from '@tanstack/react-query'
import api, { getAuthToken, toApiError } from '../utils/apiClient'
import type { ICartItem } from '../types/cart'

// Корзина запрашивается только для авторизованного пользователя (есть токен)
export function useCart() {
  return useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      try {
        const { data } = await api.get<ICartItem[]>('/api/cart-items')
        return data
      } catch (error) {
        throw toApiError(error)
      }
    },
    enabled: getAuthToken() !== null,
  })
}