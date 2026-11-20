import api, { toApiError } from './apiClient'

export interface CartItem {
  id: number
  cart_id: string
  product_id: number
  quantity: number
}

export async function fetchCartItems(cartId: string): Promise<CartItem[]> {
  try {
    const { data } = await api.get<CartItem[]>('/api/cart-items', {
      params: { cartId },
    })
    return data
  } catch (error) {
    throw toApiError(error)
  }
}

export async function addCartItem(cartId: string, productId: number): Promise<void> {
  try {
    await api.post('/api/cart-items', { cartId, productId })
  } catch (error) {
    throw toApiError(error)
  }
}

export async function updateQuantity(id: number, quantity: number): Promise<void> {
  try {
    await api.patch(`/api/cart-items/${id}`, { quantity })
  } catch (error) {
    throw toApiError(error)
  }
}

export async function deleteCartItem(id: number): Promise<void> {
  try {
    await api.delete(`/api/cart-items/${id}`)
  } catch (error) {
    throw toApiError(error)
  }
}
