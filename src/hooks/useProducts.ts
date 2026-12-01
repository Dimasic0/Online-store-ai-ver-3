import { useQuery } from '@tanstack/react-query'
import api, { toApiError } from '../utils/apiClient'
import type { IProduct } from '../types/Product'

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      try {
        const { data } = await api.get<IProduct[]>('/api/products')
        return data
      } catch (error) {
        throw toApiError(error)
      }
    },
  })
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: ['products', id],
    queryFn: async () => {
      try {
        const { data } = await api.get<IProduct>(`/api/products/${id}`)
        return data
      } catch (error) {
        throw toApiError(error)
      }
    },
  })
}
