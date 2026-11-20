import api, { toApiError } from './apiClient'

export interface CartItem {
  id: number
  quantity: number
}

export async function getCartItems(): Promise<CartItem[]> {
  try {
    const { data } = await api.get<CartItem[]>('/api/cart-items')
    return data
  } catch (error) {
    throw toApiError(error)
  }
}

export async function addCartItem(productId: number): Promise<void> {
  try {
    await api.post('/api/cart-items', { productId })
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
