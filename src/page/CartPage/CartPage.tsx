import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import CartRow from '../../components/CartRow/CartRow'
import { useCart } from '../../hooks/useCart'
import { useProducts } from '../../hooks/useProducts'
import type { CartRowData } from '../../types/cart'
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

  const rows = (cartQuery.data ?? []).map((item): CartRowData | null => {
    const product = productsQuery.data?.find((p) => p.id === item.id)
    return product
      ? { id: item.id, quantity: item.quantity, title: product.title, price: product.price }
      : null
  }).filter((row): row is CartRowData => row !== null)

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
                  <CartRow
                    key={row.id}
                    row={row}
                    isChangePending={changeQuantity.isPending}
                    isRemovePending={removeItem.isPending}
                    onChangeQuantity={(id, quantity) => changeQuantity.mutate({ id, quantity })}
                    onRemove={(id) => removeItem.mutate(id)}
                  />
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
