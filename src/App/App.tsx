import { Link } from 'react-router-dom'
import Pages from '../pages'
import './App.css'
import { useCart } from '../hooks/useCart'

function App() {
  const { data: cartItems } = useCart();

  const totalQuantity = cartItems?.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  return (
    <>
      <header className="header">
        <nav className="header__nav" aria-label="Основная навигация">
          <Link to="/" className="header__catalog-link">
            Каталог
          </Link>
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
