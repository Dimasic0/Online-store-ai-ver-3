import { render, screen, type ByRoleOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import LoginPage from './LoginPage'
import { useLogin } from '../../hooks/useAuth'
import type { UseMutationResult } from '@tanstack/react-query'
import type { IAuthResponse, ILoginPayload } from '../../types/user'

jest.mock('../../hooks/useAuth')

const mockedUseLogin = jest.mocked(useLogin)

function LocationProbe() {
  const location = useLocation()
  return <p data-testid="location">{location.pathname}</p>
}

function renderPage(from?: string) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/login', state: { from } }]}>
      <LocationProbe />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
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

function mockLogin(overrides?: IMockMutation): UseMutationResult<IAuthResponse, Error, ILoginPayload> & { mutate: jest.Mock } {
  const { mutate = jest.fn(), isPending = false, isError = false, error = null } = overrides ?? {}
  return { mutate, isPending, isError, error } as unknown as ReturnType<typeof mockLogin>
}

async function fillAndSubmit(email = 'user@example.com', password = 'secret123') {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Пароль'), password)
  await user.click(getButton({ name: 'Войти' }))
  return user
}

describe('LoginPage', () => {
  beforeEach(() => {
    mockedUseLogin.mockReturnValue(mockLogin())
  })

  it('рендерит заголовок и поля формы', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Вход' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Пароль')).toBeInTheDocument()
  })

  it('отправляет введённые email и пароль в мутацию', async () => {
    const { mutate } = mockLogin()
    mockedUseLogin.mockReturnValue(mockLogin({ mutate }))
    renderPage()

    await fillAndSubmit()

    expect(mutate).toHaveBeenCalledWith({ email: 'user@example.com', password: 'secret123' }, expect.anything())
  })

  it('показывает сообщение об ошибке после неудачного входа', () => {
    mockedUseLogin.mockReturnValue(mockLogin({ isError: true, error: new Error('Неверный email или пароль') }))
    renderPage()

    expect(screen.getByRole('alert')).toHaveTextContent('Неверный email или пароль')
  })

  it('отключает кнопку и меняет текст, пока вход выполняется', () => {
    mockedUseLogin.mockReturnValue(mockLogin({ isPending: true }))
    renderPage()

    expect(getButton({ name: 'Входим…' })).toBeDisabled()
  })

  it('после успешного входа перенаправляет на исходную страницу', async () => {
    const mutate = jest.fn((_: ILoginPayload, options: { onSuccess: () => void }) => options.onSuccess())
    mockedUseLogin.mockReturnValue(mockLogin({ mutate }))
    renderPage('/catalog')

    await fillAndSubmit()

    expect(await screen.findByTestId('location')).toHaveTextContent('/catalog')
  })
})
