import { Link } from 'react-router-dom'
import type { IProduct } from '../../types/Product'
import { formatPrice } from '../../utils/formatPrice'
import AddToCartButton from '../AddToCartButton/AddToCartButton'
import heartIcon from '../../img/heart.svg'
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
      <AddToCartButton productId={id} />
      <button type="button" className="product-card__favorite" aria-label="Добавить в избранное">
        <img src={heartIcon} alt="" width="18" height="18" />
      </button>
    </article>
  )
}

export default ProductCard
