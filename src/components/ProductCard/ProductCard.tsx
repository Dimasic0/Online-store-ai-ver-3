import { Link } from 'react-router-dom'
import type { IProduct } from '../../types/Product'
import { formatPrice } from '../../utils/formatPrice'
import AddToCartButton from '../AddToCartButton/AddToCartButton'
import './ProductCard.css'

function ProductCard({ id, title, description, image, price }: IProduct) {
  return (
    <article className="product-card">
      <Link to={`/product/${id}`} className="product-card__title-link">
        <h2 className="product-card__title">{title}</h2>
      </Link>
      <div className="product-card__body">
        <p className="product-card__description">{description}</p>
        <p className="product-card__price">{formatPrice(price)}</p>
      </div>
      <Link to={`/product/${id}`} className="product-card__image-link" tabIndex={-1} aria-hidden="true">
        <img className="product-card__image" src={image} alt="" />
      </Link>
      <button type="button" className="product-card__favorite" aria-label="Добавить в избранное">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>
      <div className="product-card__footer">
        <AddToCartButton productId={id} />
      </div>
    </article>
  )
}

export default ProductCard
