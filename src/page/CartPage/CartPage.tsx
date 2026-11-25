import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useCart } from '../../hooks/useCart'
import { useProducts } from '../../hooks/useProducts'
import type { ICartRowData } from '../../types/cart'
import { deleteCartItem, updateQuantity } from '../../utils/cartApi'
import { formatPrice } from '../../utils/formatPrice'
import './CartPage.css'

function CartPage() {
  const queryClient = useQueryClient()

  const productsQuery = useProducts()
  const cartQuery = useCart()

  const changeQuantity = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
      updateQuantity(id, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
    onError: (error) => {
      console.error('Не удалось изменить количество:', error)
    },
  })

  const removeItem = useMutation({
    mutationFn: (id: number) => deleteCartItem(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
    onError: (error) => {
      console.error('Не удалось удалить товар:', error)
    },
  })

  const isLoading = productsQuery.isPending || cartQuery.isPending
  const hasError = productsQuery.isError || cartQuery.isError

  const rows = (cartQuery.data ?? []).map((item): ICartRowData | null => {
    const product = productsQuery.data?.find((p) => p.id === item.id)
    return product
      ? { id: item.id, quantity: item.quantity, title: product.title, price: product.price }
      : null
  }).filter((row): row is ICartRowData => row !== null)

  const total = rows.reduce((sum, row) => sum + row.price * row.quantity, 0)

  return (
    <main className="cart-page">
      <div className="container">
        <h1 className="cart-page__title">Корзина</h1>
        {isLoading && <p className="cart-page__status">Загрузка корзины…</p>}
        {!isLoading && hasError && (
          <p className="cart-page__status">
            Не удалось загрузить корзину: {(productsQuery.error ?? cartQuery.error)?.message}
          </p>
        )}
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
              <tbody>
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
                          disabled={row.quantity <= 1 || changeQuantity.isPending}
                          onClick={() => changeQuantity.mutate({ id: row.id, quantity: row.quantity - 1 })}
                        >
                          −
                        </button>
                        <span className="cart-page__quantity-value">{row.quantity}</span>
                        <button
                          type="button"
                          className="cart-page__quantity-button"
                          aria-label={`Увеличить количество товара «${row.title}»`}
                          disabled={changeQuantity.isPending}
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
                        disabled={removeItem.isPending}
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
          </>
        )}
      </div>
    </main>
  )
}

export default CartPage
