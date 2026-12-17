import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import QueryStatus from './QueryStatus'
import type { IQueryStatusProps } from '../../types/queryStatus'

function renderStatus(overrides?: Partial<IQueryStatusProps>) {
  const props: IQueryStatusProps = {
    isPending: false,
    isError: false,
    error: null,
    ...overrides,
  }
  return render(<QueryStatus {...props} />)
}

describe('QueryStatus', () => {
  it('ничего не рендерит без загрузки и ошибки', () => {
    const { container } = renderStatus()

    expect(container).toBeEmptyDOMElement()
  })

  it('показывает текст по умолчанию во время загрузки', () => {
    renderStatus({ isPending: true })

    expect(screen.getByRole('status')).toHaveTextContent('Загрузка…')
  })

  it('показывает свой текст загрузки, если он передан', () => {
    renderStatus({ isPending: true, pendingText: 'Загружаем товары…' })

    expect(screen.getByRole('status')).toHaveTextContent('Загружаем товары…')
  })

  it('показывает сообщение об ошибке с текстом из error', () => {
    renderStatus({ isError: true, error: new Error('Сервер недоступен') })

    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось загрузить данные: Сервер недоступен')
  })

  it('использует свой префикс ошибки, если он передан', () => {
    renderStatus({ isError: true, error: new Error('Сервер недоступен'), errorPrefix: 'Ошибка корзины' })

    expect(screen.getByRole('alert')).toHaveTextContent('Ошибка корзины: Сервер недоступен')
  })

  it('показывает сообщение об ошибке без error.message', () => {
    renderStatus({ isError: true, error: null })

    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось загрузить данные:')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('не показывает кнопку «Повторить», если onRetry не передан', () => {
    renderStatus({ isError: true, error: new Error('Сервер недоступен') })

    expect(screen.queryByRole('button', { name: 'Повторить' })).not.toBeInTheDocument()
  })

  it('вызывает onRetry по клику на «Повторить»', async () => {
    const user = userEvent.setup()
    const onRetry = jest.fn()
    renderStatus({ isError: true, error: new Error('Сервер недоступен'), onRetry })

    await user.click(screen.getByRole('button', { name: 'Повторить' }))

    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
