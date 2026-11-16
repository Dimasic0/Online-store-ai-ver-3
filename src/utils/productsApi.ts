import type { Product } from '../types/Product'
import { getSupabase } from './supabase'

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await getSupabase().from('products').select('*')

  if (error) {
    throw new Error(error.message)
  }

  return data as Product[]
}
