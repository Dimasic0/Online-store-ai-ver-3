const CART_ID_KEY = 'cart_id'

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function getCartId(): string {
  const storedCartId = localStorage.getItem(CART_ID_KEY)

  if (storedCartId) {
    return storedCartId
  }

  const cartId = generateUuid()
  localStorage.setItem(CART_ID_KEY, cartId)
  return cartId
}
