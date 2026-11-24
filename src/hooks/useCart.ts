import { useQuery } from '@tanstack/react-query'
import { getCartItems } from '../utils/cartApi'

export function useCart() {
  return useQuery({
    queryKey: ['cart'],
    queryFn: getCartItems,
  })
}
