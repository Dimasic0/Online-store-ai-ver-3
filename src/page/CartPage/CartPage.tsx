import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { useChangeQuantity, useRemoveItem } from '../../hooks/useCartMutations'
import { useProducts } from '../../hooks/useProducts'
import QueryStatus from '../../components/QueryStatus/QueryStatus'
import PaymentForm from '../../components/PaymentForm/PaymentForm'
import type { ICartRowData } from '../../types/cart'
import { formatPrice } from '../../utils/formatPrice'
import './CartPage.css'

function CartPage() {
  const productsQuery = useProducts()
  const cartQuery = useCart()

  const changeQuantity = useChangeQuantity()
  const removeItem = useRemoveItem()

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)

  const isLoading = productsQuery.isPending || cartQuery.isPending
  const hasError = productsQuery.isError || cartQuery.isError

  const rows = (cartQuery.data ?? []).map((item): ICartRowData | null => {
    const product = productsQuery.data?.find((p) => p.id === item.id)
    return product
      ? { id: item.id, quantity: item.quantity, title: product.title, price: product.price }
      : null
  }).filter((row): row is ICartRowData => row !== null)

  const total = rows.reduce((sum, row) => sum + row.price * row.quantity, 0)

  const getDisabled = (id: number) => (changeQuantity.isPending || removeItem.isPending) && changeQuantity.variables?.id === id;

  return (
    <main className="cart-page">
      <div className="container">
        <h1 className="cart-page__title">Корзина</h1>
        <QueryStatus
          isPending={isLoading}
          isError={hasError}
          error={productsQuery.error ?? cartQuery.error}
          pendingText="Загрузка корзины…"
          errorPrefix="Не удалось загрузить корзину"
        />
        {(changeQuantity.isError || removeItem.isError) && (
          <p className="cart-page__status cart-page__status--error" role="alert">
            Не удалось сохранить изменение: {(changeQuantity.error ?? removeItem.error)?.message}
          </p>
        )}
        {!isLoading && !hasError && rows.length === 0 && (
          <p className="cart-page__status">
            Корзина пуста. Перейдите в <Link to="/">каталог</Link>, чтобы выбрать товары.
          </p>
        )}
        {rows.length > 0 && (
          <>
            <table className="cart-page__table">
              <thead>
                <tr>
                  <th scope="col">Товар</th>
                  <th scope="col">Цена</th>
                  <th scope="col">Количество</th>
                  <th scope="col">Сумма</th>
                  <th scope="col">
                    <span className="visually-hidden">Действия</span>
                  </th>
                </tr>
              </thead>
              <tbody className="cart-page__table-tbody">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="cart-page__cell">{row.title}</td>
                    <td className="cart-page__cell">{formatPrice(row.price)}</td>
                    <td className="cart-page__cell">
                      <div className="cart-page__quantity">
                        <button
                          type="button"
                          className="cart-page__quantity-button"
                          aria-label={`Уменьшить количество товара «${row.title}»`}
                          disabled={
                            row.quantity <= 1 || getDisabled(row.id)
                          }
                          onClick={() => changeQuantity.mutate({ id: row.id, quantity: row.quantity - 1 })}
                        >
                          −
                        </button>
                        <span className="cart-page__quantity-value">{row.quantity}</span>
                        <button
                          type="button"
                          className="cart-page__quantity-button"
                          aria-label={`Увеличить количество товара «${row.title}»`}
                          disabled={getDisabled(row.id)}
                          onClick={() => changeQuantity.mutate({ id: row.id, quantity: row.quantity + 1 })}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="cart-page__cell cart-page__cell--sum">
                      {formatPrice(row.price * row.quantity)}
                    </td>
                    <td className="cart-page__cell">
                      <button
                        type="button"
                        className="cart-page__delete"
                        aria-label={`Удалить товар «${row.title}» из корзины`}
                        disabled={getDisabled(row.id)}
                        onClick={() => removeItem.mutate(row.id)}
                      >
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="cart-page__total">
              Итого: {formatPrice(total)}
            </p>
            <button
              type="button"
              className="cart-page__checkout"
              onClick={() => setIsCheckoutOpen(!isCheckoutOpen)}
            >
              Оформить заказ
            </button>
            {isCheckoutOpen && <PaymentForm onClose={() => setIsCheckoutOpen(false)} />}
          </>
        )}
      </div>
    </main>
  )
}

export default CartPage
