import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import CartPage from './CartPage'
import { useProducts } from '../../hooks/useProducts'
import { useCart } from '../../hooks/useCart'
import { useChangeQuantity, useRemoveItem } from '../../hooks/useCartMutations'
import type { IProduct } from '../../types/Product'
import type { ICartItem } from '../../types/cart'
import type { AxiosError } from 'axios'
import type { IApiErrorData } from '../../types/api'
import type { IUpdateQuantityPayload } from '../../types/cart'

jest.mock('../../hooks/useProducts')
jest.mock('../../hooks/useCart')
jest.mock('../../hooks/useCartMutations')
jest.mock('../../components/PaymentForm/PaymentForm', () => function MockPaymentForm() {
  return <div>Форма оплаты</div>
})

const mockedUseProducts = jest.mocked(useProducts)
const mockedUseCart = jest.mocked(useCart)
const mockedUseChangeQuantity = jest.mocked(useChangeQuantity)
const mockedUseRemoveItem = jest.mocked(useRemoveItem)

type TProductsQuery = Partial<ReturnType<typeof useProducts>>
type TCartQuery = Partial<ReturnType<typeof useCart>>
type TMutation = Partial<ReturnType<typeof useChangeQuantity>>

function mockProductsQuery(overrides: TProductsQuery) {
  mockedUseProducts.mockReturnValue({ refetch: jest.fn(), ...overrides } as unknown as ReturnType<typeof useProducts>)
}

function mockCartQuery(overrides: TCartQuery) {
  mockedUseCart.mockReturnValue({ refetch: jest.fn(), ...overrides } as unknown as ReturnType<typeof useCart>)
}

function mockMutationHook(
  mockFn: jest.Mock,
  overrides: TMutation = {},
): jest.Mock {
  const mutate = jest.fn()
  mockFn.mockReturnValue({
    mutate,
    isPending: false,
    isError: false,
    error: null,
    variables: undefined,
    ...overrides,
  } as unknown as ReturnType<typeof useChangeQuantity>)
  return mutate
}

function createProduct(overrides: Partial<IProduct> = {}): IProduct {
  return {
    id: 1,
    title: 'Тестовый товар',
    price: 990,
    description: 'Описание товара',
    image: '/img/product.jpg',
    ...overrides,
  }
}

function createCartItem(overrides: Partial<ICartItem> = {}): ICartItem {
  return { id: 1, productId: 1, quantity: 2, ...overrides }
}

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

function mockPendingState() {
  mockProductsQuery({ data: undefined, isPending: false, isError: false, error: null })
  mockCartQuery({ data: undefined, isPending: true, isError: false, error: null })
  mockMutationHook(mockedUseChangeQuantity)
  mockMutationHook(mockedUseRemoveItem)
}

function mockLoadedState(cartItems: ICartItem[] = [createCartItem()]) {
  mockProductsQuery({
    data: [createProduct(), createProduct({ id: 2, title: 'Второй товар', price: 1500 })],
    isPending: false,
    isError: false,
    error: null,
  })
  mockCartQuery({
    data: cartItems,
    isPending: false,
    isError: false,
    error: null,
  })
  const changeMutate = mockMutationHook(mockedUseChangeQuantity)
  const removeMutate = mockMutationHook(mockedUseRemoveItem)
  return { changeMutate, removeMutate }
}

describe('CartPage', () => {
  it('показывает заголовок и текст загрузки, пока корзина грузится', () => {
    mockProductsQuery({ data: undefined, isPending: false, isError: false, error: null })
    mockCartQuery({ data: undefined, isPending: true, isError: false, error: null })

    renderPage()

    expect(screen.getByRole('heading', { name: 'Корзина' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Загрузка корзины…')
  })

  it('показывает ошибку, если загрузка корзины не удалась', () => {
    mockProductsQuery({ data: undefined, isPending: false, isError: false, error: null })
    mockCartQuery({
      data: undefined,
      isPending: false,
      isError: true,
      error: new Error('Сервер недоступен'),
    })

    renderPage()

    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось загрузить корзину: Сервер недоступен')
  })

  it('показывает сообщение о пустой корзине со ссылкой в каталог', () => {
    mockLoadedState([])

    renderPage()

    expect(screen.getByText(/Корзина пуста/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'каталог' })).toHaveAttribute('href', '/')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('отображает таблицу позиций с ценами, количеством и суммами', () => {
    mockLoadedState([
      createCartItem(),
      createCartItem({ id: 2, productId: 2, quantity: 3 }),
    ])

    renderPage()

    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByText('Тестовый товар')).toBeInTheDocument()
    expect(screen.getByText('Второй товар')).toBeInTheDocument()
    expect(screen.getByText('Итого: 6 480 ₽')).toBeInTheDocument()
  })

  it('уменьшает количество по кнопке «−»', async () => {
    const user = userEvent.setup()
    const { changeMutate } = mockLoadedState()

    renderPage()

    await user.click(screen.getByRole('button', { name: 'Уменьшить количество товара «Тестовый товар»' }))

    expect(changeMutate).toHaveBeenCalledWith({ id: 1, quantity: 1 })
  })

  it('увеличивает количество по кнопке «+»', async () => {
    const user = userEvent.setup()
    const { changeMutate } = mockLoadedState()

    renderPage()

    await user.click(screen.getByRole('button', { name: 'Увеличить количество товара «Тестовый товар»' }))

    expect(changeMutate).toHaveBeenCalledWith({ id: 1, quantity: 3 })
  })

  it('блокирует «−», когда количество равно 1', () => {
    mockLoadedState([createCartItem({ quantity: 1 })])

    renderPage()

    expect(screen.getByRole('button', { name: 'Уменьшить количество товара «Тестовый товар»' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Увеличить количество товара «Тестовый товар»' })).toBeEnabled()
  })

  it('удаляет позицию по кнопке «Удалить»', async () => {
    const user = userEvent.setup()
    const { removeMutate } = mockLoadedState()

    renderPage()

    await user.click(screen.getByRole('button', { name: 'Удалить товар «Тестовый товар» из корзины' }))

    expect(removeMutate).toHaveBeenCalledWith(1)
  })

  it('показывает ошибку мутации как alert', () => {
    mockLoadedState()
    mockMutationHook(mockedUseChangeQuantity, {
      isError: true,
      error: { message: 'Не сохранено' } as unknown as AxiosError<IApiErrorData>,
      mutate: jest.fn(),
    })

    renderPage()

    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось сохранить изменение: Не сохранено')
  })

  it('блокирует кнопки строки во время мутации этой строки', () => {
    mockLoadedState()
    mockMutationHook(mockedUseChangeQuantity, {
      isPending: true,
      variables: { id: 1, quantity: 3 } satisfies IUpdateQuantityPayload,
      mutate: jest.fn(),
    })

    renderPage()

    expect(screen.getByRole('button', { name: 'Увеличить количество товара «Тестовый товар»' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Удалить товар «Тестовый товар» из корзины' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Увеличить количество товара «Второй товар»' })).toBeEnabled()
  })

  it('открывает и закрывает форму оплаты по кнопке «Оформить заказ»', async () => {
    const user = userEvent.setup()
    mockLoadedState()

    renderPage()

    expect(screen.queryByText('Форма оплаты')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Оформить заказ' }))
    expect(screen.getByText('Форма оплаты')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Оформить заказ' }))
    expect(screen.queryByText('Форма оплаты')).not.toBeInTheDocument()
  })
})
