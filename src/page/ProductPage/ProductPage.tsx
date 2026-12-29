import { Link, useParams } from 'react-router-dom'
import { useProduct } from '../../hooks/useProducts'
import QueryStatus from '../../components/QueryStatus/QueryStatus'
import AddToCartButton from '../../components/AddToCartButton/AddToCartButton'
import { formatPrice } from '../../utils/formatPrice'
import './ProductPage.css'

function ProductPage() {
  const { id } = useParams()
  const productId = Number(id)

  const { data: product, isPending, isError, error, refetch } = useProduct(productId)

  return (
    <main className="product-page">
      <div className="container">
        {Number.isNaN(productId) ? (
          <p className="product-page__status">
            Некорректный адрес товара. Перейдите в <Link to="/">каталог</Link>.
          </p>
        ) : (
          <>
            <QueryStatus
              isPending={isPending}
              isError={isError}
              error={error}
              pendingText="Загрузка товара…"
              errorPrefix="Не удалось загрузить товар"
              onRetry={() => refetch()}
            />
            {product && (
              <article className="product-page__card">
                <h1 className="product-page__title">{product.title}</h1>
                <img
                  className="product-page__image"
                  src={product.image}
                  alt={`Фото: ${product.title}`}
                />
                <div className="product-page__info">
                  <p className="product-page__description">{product.description}</p>
                  <p className="product-page__price">{formatPrice(product.price)}</p>
                  <AddToCartButton productId={product.id} />
                </div>
              </article>
            )}
          </>
        )}
      </div>
    </main>
  )
}

export default ProductPage
