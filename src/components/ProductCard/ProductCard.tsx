import type { Product } from '../../types/Product'
import './ProductCard.css'

interface ProductCardProps {
  product: Product
}

function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <h2 className="product-card__title">{product.title}</h2>
      <div className="product-card__body">
        <p className="product-card__description">{product.description}</p>
        <p className="product-card__price">{product.price} ₽</p>
      </div>
      <img className="product-card__image" src={product.image} alt={product.description} />
      <button type="button" className="product-card__favorite">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        <span className="product-card__favorite-text">Добавить в избранное</span>
      </button>
    </article>
  )
}

export default ProductCard
