export interface ICartItem {
  id: number
  productId: number
  quantity: number
}

export interface ICartRowData {
  id: number
  quantity: number
  title: string
  price: number
}

export interface IAddToCartPayload {
  productId: number
}

export interface IUpdateQuantityPayload {
  id: number
  quantity: number
}