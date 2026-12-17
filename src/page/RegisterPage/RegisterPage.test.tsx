import { render, screen, type ByRoleOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import RegisterPage from './RegisterPage'
import { useRegister } from '../../hooks/useAuth'
import type { UseMutationResult } from '@tanstack/react-query'
import type { IAuthResponse, IRegisterPayload } from '../../types/user'

jest.mock('../../hooks/useAuth')

const mockedUseRegister = jest.mocked(useRegister)

function LocationProbe() {
  const location = useLocation()
  return <p data-testid="location">{location.pathname}</p>
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <LocationProbe />
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<p>Catalog</p>} />
      </Routes>
    </MemoryRouter>
  )
}

const getButton = (props: ByRoleOptions): HTMLButtonElement => screen.getByRole('button', props)

interface IMockMutation {
  mutate?: jest.Mock
  isPending?: boolean
  isError?: boolean
  error?: Error | null
}

function mockRegister(overrides?: IMockMutation): UseMutationResult<IAuthResponse, Error, IRegisterPayload> & { mutate: jest.Mock } {
  const { mutate = jest.fn(), isPending = false, isError = false, error = null } = overrides ?? {}
  return { mutate, isPending, isError, error } as unknown as ReturnType<typeof mockRegister>
}

interface IFormOverrides {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

async function fillAndSubmit(overrides?: IFormOverrides) {
  const { name = 'Иван', email = 'user@example.com', password = 'secret123', confirmPassword = password } = overrides ?? {}
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Имя'), name)
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Пароль'), password)
  await user.type(screen.getByLabelText('Повторите пароль'), confirmPassword)
  await user.click(getButton({ name: 'Зарегистрироваться' }))
  return { name, email, password }
}

describe('RegisterPage', () => {
  beforeEach(() => {
    mockedUseRegister.mockReturnValue(mockRegister())
  })

  it('рендерит заголовок и поля формы', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Регистрация' })).toBeInTheDocument()
    expect(screen.getByLabelText('Имя')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Пароль')).toBeInTheDocument()
    expect(screen.getByLabelText('Повторите пароль')).toBeInTheDocument()
  })

  it('не отправляет запрос, если пароль короче 6 символов', async () => {
    const { mutate } = mockRegister()
    mockedUseRegister.mockReturnValue(mockRegister({ mutate }))
    renderPage()

    await fillAndSubmit({ password: '123' })

    expect(screen.getByRole('alert')).toHaveTextContent('Пароль должен быть не короче 6 символов')
    expect(mutate).not.toHaveBeenCalled()
  })

  it('не отправляет запрос, если пароли не совпадают', async () => {
    const { mutate } = mockRegister()
    mockedUseRegister.mockReturnValue(mockRegister({ mutate }))
    renderPage()

    await fillAndSubmit({ confirmPassword: 'other123' })

    expect(screen.getByRole('alert')).toHaveTextContent('Пароли не совпадают')
    expect(mutate).not.toHaveBeenCalled()
  })

  it('отправляет введённые данные в мутацию при валидной форме', async () => {
    const { mutate } = mockRegister()
    mockedUseRegister.mockReturnValue(mockRegister({ mutate }))
    renderPage()

    const form = await fillAndSubmit()

    expect(mutate).toHaveBeenCalledWith(form, expect.anything())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('показывает ошибку API после неудачной регистрации', () => {
    mockedUseRegister.mockReturnValue(mockRegister({ isError: true, error: new Error('Email уже занят') }))
    renderPage()

    expect(screen.getByRole('alert')).toHaveTextContent('Email уже занят')
  })

  it('отключает кнопку и меняет текст, пока регистрация выполняется', () => {
    mockedUseRegister.mockReturnValue(mockRegister({ isPending: true }))
    renderPage()

    expect(getButton({ name: 'Регистрируем…' })).toBeDisabled()
  })

  it('после успешной регистрации перенаправляет на главную', async () => {
    const mutate = jest.fn((_: IRegisterPayload, options: { onSuccess: () => void }) => options.onSuccess())
    mockedUseRegister.mockReturnValue(mockRegister({ mutate }))
    renderPage()

    await fillAndSubmit()

    expect(await screen.findByTestId('location')).toHaveTextContent('/')
  })
})
