import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Product } from '../../types/Product'
import { addCartItem, getCartItems } from '../../utils/cartApi'
import { formatPrice } from '../../utils/formatPrice'
import './ProductCard.css'

function ProductCard({ id, title, description, image, price }: Product) {
  const queryClient = useQueryClient()

  const { data: cartItems } = useQuery({
    queryKey: ['cart'],
    queryFn: getCartItems,
  })

  const quantityInCart = cartItems?.find((item) => item.id === id)?.quantity ?? 0

  const addToCart = useMutation({
    mutationFn: () => addCartItem(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
    onError: (error) => {
      console.error('Не удалось добавить товар в корзину:', error)
    },
  })

  return (
    <article className="product-card">
      <h2 className="product-card__title">{title}</h2>
      <div className="product-card__body">
        <p className="product-card__description">{description}</p>
        <p className="product-card__price">{formatPrice(price)}</p>
      </div>
      <img className="product-card__image" src={image} alt={`Фото: ${title}`} />
      <button type="button" className="product-card__favorite" aria-label="Добавить в избранное">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
      <button
        type="button"
        className={
          quantityInCart > 0
            ? 'product-card__basket product-card__basket--in-cart'
            : 'product-card__basket'
        }
        disabled={addToCart.isPending}
        onClick={() => addToCart.mutate()}
      >
        {quantityInCart > 0 ? `В корзине ${quantityInCart} шт.` : 'Добавить в корзину'}
      </button>
      {addToCart.isError && (
        <p className="product-card__error" role="alert">
          {(addToCart.error as Error).message}
        </p>
      )}
    </article>
  )
}

export default ProductCard
