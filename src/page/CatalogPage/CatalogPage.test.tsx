import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import CatalogPage from './CatalogPage'
import { useProducts } from '../../hooks/useProducts'
import type { IProduct } from '../../types/Product'

jest.mock('../../hooks/useProducts')

const mockedUseProducts = jest.mocked(useProducts)

type TProductsQuery = Partial<ReturnType<typeof useProducts>>

function mockQueryResult(overrides: TProductsQuery) {
  const refetch = jest.fn()
  mockedUseProducts.mockReturnValue({ refetch, ...overrides } as unknown as ReturnType<typeof useProducts>)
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

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <CatalogPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('CatalogPage', () => {
  it('показывает заголовок и текст загрузки, пока товары грузятся', () => {
    mockQueryResult({ data: undefined, isPending: true, isError: false, error: null })

    renderPage()

    expect(screen.getByRole('heading', { name: 'Каталог' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Загрузка товаров…')
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('отображает список товаров после загрузки', () => {
    mockQueryResult({
      data: [createProduct(), createProduct({ id: 2, title: 'Второй товар', price: 1500 })],
      isPending: false,
      isError: false,
      error: null,
    })

    renderPage()

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(screen.getByText('Тестовый товар')).toBeInTheDocument()
    expect(screen.getByText('Второй товар')).toBeInTheDocument()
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

    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось загрузить товары: Сервер недоступен')

    await user.click(screen.getByRole('button', { name: 'Повторить' }))

    expect(refetch).toHaveBeenCalledTimes(1)
  })
})
