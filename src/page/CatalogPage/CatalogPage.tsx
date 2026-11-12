import ProductCard from '../../components/ProductCard/ProductCard'
import { products } from '../../mocks/products'
import './CatalogPage.css'

function CatalogPage() {
  return (
    <main className="catalog-page">
      <div className="container">
        <h1 className="catalog-page__title">Каталог</h1>
        <ul className="catalog-page__list">
          {products.map((product) => (
            <li key={product.id} className="catalog-page__item">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}

export default CatalogPage
