import type { CartRowData } from '../../types/cart'
import { formatPrice } from '../../utils/formatPrice'
import './CartRow.css'

interface CartRowProps {
  row: CartRowData
  isChangePending: boolean
  isRemovePending: boolean
  onChangeQuantity: (id: number, quantity: number) => void
  onRemove: (id: number) => void
}

function CartRow({
  row,
  isChangePending,
  isRemovePending,
  onChangeQuantity,
  onRemove,
}: CartRowProps) {
  return (
    <tr>
      <td className="cart-row__cell">{row.title}</td>
      <td className="cart-row__cell">{formatPrice(row.price)}</td>
      <td className="cart-row__cell">
        <div className="cart-row__quantity">
          <button
            type="button"
            className="cart-row__quantity-button"
            aria-label={`Уменьшить количество товара «${row.title}»`}
            disabled={row.quantity <= 1 || isChangePending}
            onClick={() => onChangeQuantity(row.id, row.quantity - 1)}
          >
            −
          </button>
          <span className="cart-row__quantity-value">{row.quantity}</span>
          <button
            type="button"
            className="cart-row__quantity-button"
            aria-label={`Увеличить количество товара «${row.title}»`}
            disabled={isChangePending}
            onClick={() => onChangeQuantity(row.id, row.quantity + 1)}
          >
            +
          </button>
        </div>
      </td>
      <td className="cart-row__cell cart-row__cell--sum">
        {formatPrice(row.price * row.quantity)}
      </td>
      <td className="cart-row__cell">
        <button
          type="button"
          className="cart-row__delete"
          aria-label={`Удалить товар «${row.title}» из корзины`}
          disabled={isRemovePending}
          onClick={() => onRemove(row.id)}
        >
          Удалить
        </button>
      </td>
    </tr>
  )
}

export default CartRow
