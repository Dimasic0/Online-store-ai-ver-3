import { getSupabase } from './supabase'

export interface CartItem {
  id: number
  cart_id: string
  product_id: number
  quantity: number
}

export async function fetchCartItems(cartId: string): Promise<CartItem[]> {
  const { data, error } = await getSupabase()
    .from('cart_items')
    .select('id, cart_id, product_id, quantity')
    .eq('cart_id', cartId)

  if (error) {
    throw new Error(error.message)
  }

  return data as CartItem[]
}

export async function addCartItem(cartId: string, productId: number): Promise<void> {
  const { data: existing } = await getSupabase()
    .from('cart_items')
    .select('id, quantity')
    .eq('cart_id', cartId)
    .eq('product_id', productId)
    .maybeSingle()

  if (existing) {
    await updateQuantity(existing.id, existing.quantity + 1)
    return
  }

  const { error } = await getSupabase()
    .from('cart_items')
    .insert({ cart_id: cartId, product_id: productId, quantity: 1 })

  if (error) {
    throw new Error(error.message)
  }
}

export async function updateQuantity(id: number, quantity: number): Promise<void> {
  const { error } = await getSupabase()
    .from('cart_items')
    .update({ quantity })
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }
}

export async function deleteCartItem(id: number): Promise<void> {
  const { error } = await getSupabase().from('cart_items').delete().eq('id', id)

  if (error) {
    throw new Error(error.message)
  }
}
