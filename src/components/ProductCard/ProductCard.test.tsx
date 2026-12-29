import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ProductCard from './ProductCard'
import AddToCartButton from '../AddToCartButton/AddToCartButton'
import type { IProduct } from '../../types/Product'

jest.mock('../AddToCartButton/AddToCartButton')

const MockedAddToCartButton = jest.mocked(AddToCartButton)
MockedAddToCartButton.mockImplementation(() => <button type="button">AddToCartButton</button>)

const product: IProduct = {
  id: 42,
  title: 'Смартфон Pro',
  description: 'Мощный смартфон с большим экраном',
  image: '/img/phone.png',
  price: 79990,
}

function renderCard() {
  return render(
    <MemoryRouter>
      <ProductCard {...product} />
    </MemoryRouter>
  )
}

describe('ProductCard', () => {
  it('рендерит карточку товара как article', () => {
    renderCard()

    expect(screen.getByRole('article')).toBeInTheDocument()
  })

  it('отображает название товара', () => {
    renderCard()

    expect(screen.getByRole('heading', { level: 2, name: 'Смартфон Pro' })).toBeInTheDocument()
  })

  it('отображает описание товара', () => {
    renderCard()

    expect(screen.getByText('Мощный смартфон с большим экраном')).toBeInTheDocument()
  })

  it('отображает отформатированную цену', () => {
    renderCard()

    expect(screen.getByText('79 990 ₽')).toBeInTheDocument()
  })

  it('содержит ссылку на страницу товара в заголовке', () => {
    renderCard()

    expect(screen.getByRole('link', { name: 'Смартфон Pro' })).toHaveAttribute('href', '/product/42')
  })

  it('передаёт id товара в кнопку добавления в корзину', () => {
    renderCard()

    expect(MockedAddToCartButton).toHaveBeenCalledWith(
      expect.objectContaining({ productId: 42 }),
      undefined
    )
  })

  it('рендерит кнопку добавления в избранное с доступным названием', () => {
    renderCard()

    expect(screen.getByRole('button', { name: 'Добавить в избранное' })).toBeInTheDocument()
  })

  it('показывает картинку товара как декоративную', () => {
    renderCard()

    const images = screen.getAllByAltText('')
    expect(images).toHaveLength(2)

    expect(images[0]).toHaveAttribute('src', '/img/phone.png')
    expect(images[1]).toHaveAttribute('src', 'test-file-stub')
  })
})
