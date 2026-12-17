import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormattedInput from './FormattedInput'

function renderInput(props: Parameters<typeof FormattedInput>[0] = {}) {
  const utils = render(<FormattedInput aria-label="Тестовое поле" {...props} />)
  return { input: screen.getByRole('textbox', { name: 'Тестовое поле' }), ...utils }
}

describe('FormattedInput', () => {
  it('рендерит поле с начальным значением', () => {
    const { input } = renderInput({ value: '123' })

    expect(input).toHaveValue('123')
  })

  it('выводит введённый текст без формата и вызывает onChange с ним же', async () => {
    const user = userEvent.setup()
    const handleChange = jest.fn()
    const { input } = renderInput({ onChange: handleChange })

    await user.type(input, 'abc')

    expect(input).toHaveValue('abc')
    expect(handleChange).toHaveBeenLastCalledWith('abc')
  })

  it('применяет функцию format к вводу и передаёт форматированное значение в onChange', async () => {
    const user = userEvent.setup()
    const handleChange = jest.fn()
    const format = (text: string) => text.replace(/\D/g, '')
    const { input } = renderInput({ onChange: handleChange, format })

    await user.type(input, 'a1b2')

    expect(input).toHaveValue('12')
    expect(handleChange).toHaveBeenLastCalledWith('12')
  })

  it('не падает при вводе без onChange', async () => {
    const user = userEvent.setup()
    const { input } = renderInput()

    await user.type(input, 'x')

    expect(input).toHaveValue('x')
  })
})
