import type { Product } from '../types/Product'
import api, { toApiError } from './apiClient'

export async function fetchProducts(): Promise<Product[]> {
  try {
    const { data } = await api.get<Product[]>('/api/products')
    return data
  } catch (error) {
    throw toApiError(error)
  }
}
