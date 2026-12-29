import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ProductPage from './ProductPage'
import { useProduct } from '../../hooks/useProducts'
import type { IProduct } from '../../types/Product'

jest.mock('../../hooks/useProducts')

const mockedUseProduct = jest.mocked(useProduct)

type TProductQuery = Partial<ReturnType<typeof useProduct>>

function mockQueryResult(overrides: TProductQuery) {
  const refetch = jest.fn()
  mockedUseProduct.mockReturnValue({ refetch, ...overrides } as unknown as ReturnType<typeof useProduct>)
  return { refetch }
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

function renderPage(path = '/product/1') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/product/:id" element={<ProductPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('ProductPage', () => {
  it('показывает текст загрузки, пока товар грузится', () => {
    mockQueryResult({ data: undefined, isPending: true, isError: false, error: null })

    renderPage()

    expect(screen.getByRole('status')).toHaveTextContent('Загрузка товара…')
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  it('отображает карточку товара после загрузки', () => {
    const product = createProduct()
    mockQueryResult({ data: product, isPending: false, isError: false, error: null })

    renderPage()

    expect(screen.getByRole('heading', { name: product.title })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: `Фото: ${product.title}` })).toHaveAttribute('src', product.image)
    expect(screen.getByText('Описание товара')).toBeInTheDocument()
    expect(screen.getByText('990 ₽')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Добавить в корзину' })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('показывает ошибку и кнопку «Повторить», если загрузка не удалась', async () => {
    const user = userEvent.setup()
    const { refetch } = mockQueryResult({
      data: undefined,
      isPending: false,
      isError: true,
      error: new Error('Сервер недоступен'),
    })

    renderPage()

    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось загрузить товар: Сервер недоступен')

    await user.click(screen.getByRole('button', { name: 'Повторить' }))

    expect(refetch).toHaveBeenCalledTimes(1)
  })

  it('показывает сообщение о некорректном адресе и не запрашивает товар', () => {
    renderPage('/product/abc')

    expect(screen.getByText(/Некорректный адрес товара/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'каталог' })).toHaveAttribute('href', '/')
    expect(mockedUseProduct).toHaveBeenCalledWith(NaN)
  })
})
