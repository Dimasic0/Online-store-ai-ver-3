import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import NotFoundPage from './NotFoundPage'

function renderPage() {
  return render(
    <MemoryRouter>
      <NotFoundPage />
    </MemoryRouter>
  )
}

describe('NotFoundPage', () => {
  it('рендерит заголовок и текст о ненайденной странице', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Страница не найдена' })).toBeInTheDocument()
    expect(screen.getByText('Такой страницы не существует или она была удалена.')).toBeInTheDocument()
  })

  it('содержит ссылку на каталог', () => {
    renderPage()

    expect(screen.getByRole('link', { name: 'Вернуться в каталог' })).toHaveAttribute('href', '/')
  })
})
