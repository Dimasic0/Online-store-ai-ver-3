import { Route, Routes } from 'react-router-dom'
import CartPage from './page/CartPage/CartPage'
import CatalogPage from './page/CatalogPage/CatalogPage'
import LoginPage from './page/LoginPage/LoginPage'
import NotFoundPage from './page/NotFoundPage/NotFoundPage'
import ProductPage from './page/ProductPage/ProductPage'
import RegisterPage from './page/RegisterPage/RegisterPage'
import RequireAuth from './components/RequireAuth/RequireAuth'

function Pages() {
  return (
    <Routes>
      <Route path="/" element={<CatalogPage />} />
      <Route path="/cart" element={<RequireAuth><CartPage /></RequireAuth>} />
      <Route path="/product/:id" element={<ProductPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default Pages