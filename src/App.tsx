import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import Pages from './pages'
import { fetchCartItems } from './utils/cartApi'
import { getCartId } from './utils/cartId'
import './App.css'

function App() {
  const cartId = getCartId()

  const { data: cartItems } = useQuery({
    queryKey: ['cart', cartId],
    queryFn: () => fetchCartItems(cartId),
  })

  const totalQuantity = cartItems?.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  return (
    <>
      <header className="header">
        <nav className="header__nav" aria-label="Основная навигация">
          <Link to="/cart" className="header__cart-link">
            Корзина
            {totalQuantity > 0 && (
              <span className="header__cart-count" aria-label={`В корзине ${totalQuantity} шт.`}>
                {totalQuantity}
              </span>
            )}
          </Link>
        </nav>
      </header>
      <Pages />
      <footer className="footer"></footer>
    </>
  )
}

export default App
