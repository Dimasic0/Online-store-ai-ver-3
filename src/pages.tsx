import { Route, Routes } from 'react-router-dom'
import CartPage from './page/CartPage/CartPage'
import CatalogPage from './page/CatalogPage/CatalogPage'
import NotFoundPage from './page/NotFoundPage/NotFoundPage'
import ProductPage from './page/ProductPage/ProductPage'

function Pages() {
  return (
    <Routes>
      <Route path="/" element={<CatalogPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/product/:id" element={<ProductPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default Pages
