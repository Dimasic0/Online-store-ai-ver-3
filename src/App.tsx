import { Link } from 'react-router-dom'
import Pages from './pages'
import './App.css'

function App() {
  return (
    <>
      <header className="header">
        <Link to="/cart" className="header__cart-link">Корзина</Link>
      </header>
      <Pages />
      <footer className="footer"></footer>
    </>
  )
}

export default App
