import { useQuery } from '@tanstack/react-query'
import ProductCard from '../../components/ProductCard/ProductCard'
import { getProducts } from '../../utils/productsApi'
import './CatalogPage.css'

function CatalogPage() {
  const { data: products, isPending, isError, error, refetch } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts,
  })
  console.log('products=', products);
  return (
    <main className="catalog-page">
      <div className="container">
        <h1 className="catalog-page__title">Каталог</h1>
        {isPending && <p className="catalog-page__status">Загрузка товаров…</p>}
        {isError && (
          <div className="catalog-page__status">
            <p className="catalog-page__error">
              Не удалось загрузить товары: {error.message}
            </p>
            <button type="button" className="catalog-page__retry" onClick={() => refetch()}>
              Повторить
            </button>
          </div>
        )}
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
