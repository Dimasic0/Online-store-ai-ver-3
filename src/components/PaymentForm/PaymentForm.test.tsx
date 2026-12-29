import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PaymentForm from './PaymentForm'

function renderForm() {
  const utils = render(<PaymentForm onClose={jest.fn()} />)
  return { ...utils }
}

describe('PaymentForm', () => {
  it('рендерит форму с полями карты и кнопкой оплаты', () => {
    renderForm()

    expect(screen.getByLabelText('Введите номер карты')).toBeInTheDocument()
    expect(screen.getByLabelText('Месяц и год')).toBeInTheDocument()
    expect(screen.getByLabelText('CVV')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Оплатить' })).toBeInTheDocument()
  })

  it('форматирует номер карты при вводе', async () => {
    const user = userEvent.setup()
    renderForm()
    const input = screen.getByLabelText('Введите номер карты')

    await user.type(input, '4111111111111111')

    expect(input).toHaveValue('4111 1111 1111 1111')
  })

  it('форматирует срок действия при вводе', async () => {
    const user = userEvent.setup()
    renderForm()
    const input = screen.getByLabelText('Месяц и год')

    await user.type(input, '1229')

    expect(input).toHaveValue('12/29')
  })

  it('не показывает CVV в открытом виде', async () => {
    const user = userEvent.setup()
    renderForm()
    const input = screen.getByLabelText('CVV')

    await user.type(input, '123')

    expect(input).toHaveValue('123')
    expect(input).toHaveAttribute('type', 'password')
  })

  it('ограничивает CVV тремя символами', async () => {
    const user = userEvent.setup()
    renderForm()
    const input = screen.getByLabelText('CVV')

    await user.type(input, '12345')

    expect(input).toHaveValue('123')
  })

  it('вызывает onClose при клике по кнопке закрытия', async () => {
    const user = userEvent.setup()
    const handleClose = jest.fn()
    render(<PaymentForm onClose={handleClose} />)

    await user.click(screen.getByRole('button', { name: 'Закрыть форму оплаты' }))

    expect(handleClose).toHaveBeenCalledTimes(1)
  })
})
