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
        <nav className="header__nav" aria-label="РћСЃРЅРѕРІРЅР°СЏ РЅР°РІРёРіР°С†РёСЏ">
          <Link to="/cart" className="header__cart-link">
            РљРѕСЂР·РёРЅР°
            {totalQuantity > 0 && (
              <span className="header__cart-count" aria-label={`Р’ РєРѕСЂР·РёРЅРµ ${totalQuantity} С€С‚.`}>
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
