import { Link } from 'react-router-dom'
import Pages from './pages'
import './App.css'

function App() {
  return (
    <>
      <header className="header">
        <nav className="header__nav" aria-label="Основная навигация">
          <Link to="/cart" className="header__cart-link">Корзина</Link>
        </nav>
      </header>
      <Pages />
      <footer className="footer"></footer>
    </>
  )
}

export default App
