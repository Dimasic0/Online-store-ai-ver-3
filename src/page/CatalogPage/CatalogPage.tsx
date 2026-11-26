import { useProducts } from '../../hooks/useProducts'
import ProductCard from '../../components/ProductCard/ProductCard'
import QueryStatus from '../../components/QueryStatus/QueryStatus'
import './CatalogPage.css'

function CatalogPage() {
  const { data: products, isPending, isError, error, refetch } = useProducts()
  return (
    <main className="catalog-page">
      <div className="container">
        <h1 className="catalog-page__title">Каталог</h1>
        <QueryStatus
          isPending={isPending}
          isError={isError}
          error={error}
          pendingText="Загрузка товаров…"
          errorPrefix="Не удалось загрузить товары"
          onRetry={() => refetch()}
        />
        {products && (
          <ul className="catalog-page__list">
            {products.map((product) => (
              <li key={product.id} className="catalog-page__item">
                <ProductCard {...product} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}

export default CatalogPage
