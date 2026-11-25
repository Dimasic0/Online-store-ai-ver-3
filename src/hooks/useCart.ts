import { useQuery } from '@tanstack/react-query'
import api, { toApiError } from '../utils/apiClient'
import type { CartItem } from '../utils/cartApi'

export function useCart() {
  return useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      try {
        const { data } = await api.get<CartItem[]>('/api/cart-items')
        return data
      } catch (error) {
        throw toApiError(error)
      }
    },
  })
}
