import api from './apiClient'

export async function addCartItem(productId: number): Promise<void> {
  await api.post('/api/cart-items', { productId })
}

export async function updateQuantity(id: number, quantity: number): Promise<void> {
  await api.patch(`/api/cart-items/${id}`, { quantity })
}

export async function deleteCartItem(id: number): Promise<void> {
  await api.delete(`/api/cart-items/${id}`)
}
