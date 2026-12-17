import { render, screen, type ByRoleOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import AddToCartButton from './AddToCartButton'
import { useCart } from '../../hooks/useCart'
import { useAddToCart } from '../../hooks/useCartMutations'
import { useMe } from '../../hooks/useAuth'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ICartItem } from '../../types/cart'
import type { IUser } from '../../types/user'

jest.mock('../../hooks/useCart')
jest.mock('../../hooks/useCartMutations')
jest.mock('../../hooks/useAuth')

const mockedUseCart = jest.mocked(useCart)
const mockedUseAddToCart = jest.mocked(useAddToCart)
const mockedUseMe = jest.mocked(useMe)

function LocationProbe() {
  const location = useLocation()
  return <p data-testid="location">{location.pathname}</p>
}

function renderButton(productId = 1) {
  return render(
    <MemoryRouter initialEntries={['/catalog']}>
      <LocationProbe />
      <Routes>
        <Route path="/catalog" element={<AddToCartButton productId={productId} />} />
        <Route path="/login" element={<p>Login</p>} />
      </Routes>
    </MemoryRouter>
  )
}

const getButton = (props: ByRoleOptions): HTMLButtonElement => screen.getByRole('button', props);

interface IMockMutation {
  mutate?: jest.Mock
  isPending?: boolean
  isError?: boolean
  error?: Error | null
}

function mockUseQueryResult<TData>(data: TData | undefined) {
  return { data } as unknown as UseQueryResult<TData, Error>
}

function mockUseAddToCart(overrides?: IMockMutation) {
  const { mutate = jest.fn(), isPending = false, isError = false, error = null } = overrides ?? {}
  return { mutate, isPending, isError, error } as unknown as ReturnType<typeof useAddToCart>
}

describe('AddToCartButton', () => {
  beforeEach(() => {
    mockedUseCart.mockReturnValue(mockUseQueryResult<ICartItem[]>(undefined))
    mockedUseMe.mockReturnValue(mockUseQueryResult<IUser>(undefined))
    mockedUseAddToCart.mockReturnValue(mockUseAddToCart())
  })

  it('рендерит кнопку «Добавить в корзину», если товара нет в корзине', () => {
    renderButton()

    expect(getButton({ name: 'Добавить в корзину' })).toBeInTheDocument()
  })

  it('рендерит кнопку с количеством, если товар уже в корзине', () => {
    mockedUseCart.mockReturnValue(mockUseQueryResult<ICartItem[]>([{ id: 1, productId: 1, quantity: 3 }]))

    renderButton()

    expect(getButton({ name: 'В корзине 3 шт.' })).toBeInTheDocument()
  })

  it('для гостя перенаправляет на страницу входа вместо мутации', async () => {
    const user = userEvent.setup()
    renderButton()

    await user.click(getButton({ name: 'Добавить в корзину' }))

    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expect(mockedUseAddToCart().mutate).not.toHaveBeenCalled()
  })

  it('для авторизованного пользователя вызывает мутацию с id товара', async () => {
    const user = userEvent.setup()
    const mutate = jest.fn()
    mockedUseMe.mockReturnValue(mockUseQueryResult<IUser>({ id: 1, email: 'user@example.com', name: 'User' }))
    mockedUseAddToCart.mockReturnValue(mockUseAddToCart({ mutate }))
    renderButton(42)

    await user.click(getButton({ name: 'Добавить в корзину' }))

    expect(mutate).toHaveBeenCalledWith(42)
  })

  it('отключает кнопку, пока мутация выполняется', () => {
    mockedUseAddToCart.mockReturnValue(mockUseAddToCart({ isPending: true }))

    renderButton()

    expect(getButton({ name: 'Добавить в корзину' })).toBeDisabled()
  })

  it('показывает сообщение об ошибке после неудачной мутации', () => {
    mockedUseAddToCart.mockReturnValue(mockUseAddToCart({ isError: true, error: new Error('Не удалось добавить') }))

    renderButton()

    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось добавить')
  })
})
