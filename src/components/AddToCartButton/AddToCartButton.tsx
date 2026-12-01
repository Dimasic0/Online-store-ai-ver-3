import { useCart } from '../../hooks/useCart'
import { useAddToCart } from '../../hooks/useCartMutations'
import './AddToCartButton.css'

interface IAddToCartButtonProps {
  productId: number
}

function AddToCartButton({ productId }: IAddToCartButtonProps) {
  const { data: cartItems } = useCart()

  const quantityInCart = cartItems?.find((item) => item.id === productId)?.quantity ?? 0

  const addToCart = useAddToCart()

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
        onClick={() => addToCart.mutate(productId)}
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
