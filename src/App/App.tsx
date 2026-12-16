import { Link } from 'react-router-dom'
import Pages from '../pages'
import './App.css'
import { useCart } from '../hooks/useCart'
import { useLogout, useMe } from '../hooks/useAuth'

function App() {
  const meQuery = useMe()
  // Корзина запрашивается только после подтверждения авторизации
  const isAuthenticated = meQuery.data !== undefined && meQuery.data !== null
  const { data: cartItems } = useCart()

  const totalQuantity = cartItems?.reduce((sum, item) => sum + item.quantity, 0) ?? 0

  const logout = useLogout()

  return (
    <>
      <header className="header">
        <nav className="header__nav" aria-label="Основная навигация">
          <Link to="/" className="header__catalog-link">
            Каталог
          </Link>
          {isAuthenticated && (
            <Link to="/cart" className="header__cart-link">
              Корзина
              {totalQuantity > 0 && (
                <span className="header__cart-count" aria-label={`В корзине ${totalQuantity} шт.`}>
                  {totalQuantity}
                </span>
              )}
            </Link>
          )}
          {isAuthenticated ? (
            <>
              <span className="header__user-name">{meQuery.data?.name}</span>
              <button type="button" className="header__auth-button" onClick={logout}>
                Выйти
              </button>
            </>
          ) : (
            <Link to="/login" className="header__auth-link">
              Войти
            </Link>
          )}
        </nav>
      </header>
      <Pages />
      <footer className="footer"></footer>
    </>
  )
}

export default App