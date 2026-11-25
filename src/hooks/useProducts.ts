import { useQuery } from '@tanstack/react-query'
import api, { toApiError } from '../utils/apiClient'
import type { Product } from '../types/Product'

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      try {
        const { data } = await api.get<Product[]>('/api/products')
        return data
      } catch (error) {
        throw toApiError(error)
      }
    },
  })
}
