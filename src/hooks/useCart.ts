import { useQuery } from '@tanstack/react-query'
import api, { toApiError } from '../utils/apiClient'
import type { ICartItem } from '../types/cart'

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
  })
}
