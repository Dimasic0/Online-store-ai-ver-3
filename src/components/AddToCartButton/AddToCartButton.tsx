import { useNavigate } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { useAddToCart } from '../../hooks/useCartMutations'
import { useMe } from '../../hooks/useAuth'
import './AddToCartButton.css'

interface IAddToCartButtonProps {
  productId: number
}

function AddToCartButton({ productId }: IAddToCartButtonProps) {
  const navigate = useNavigate()
  const meQuery = useMe()
  // Гость не имеет корзины: вместо запроса сразу отправляем на вход
  const isAuthenticated = meQuery.data !== undefined && meQuery.data !== null

  const { data: cartItems } = useCart()

  const quantityInCart = cartItems?.find((item) => item.productId === productId)?.quantity ?? 0

  const addToCart = useAddToCart()

  const handleClick = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    addToCart.mutate(productId)
  }

  return (
    <>
      <button
        type="button"
        className={
          quantityInCart > 0
            ? 'add-to-cart-button add-to-cart-button--in-cart'
            : 'add-to-cart-button'
        }
        disabled={addToCart.isPending}
        onClick={handleClick}
      >
        {quantityInCart > 0 ? `В корзине ${quantityInCart} шт.` : 'Добавить в корзину'}
      </button>
      {addToCart.isError && (
        <p className="add-to-cart-button__error" role="alert">
          {addToCart.error.message}
        </p>
      )}
    </>
  )
}

export default AddToCartButton