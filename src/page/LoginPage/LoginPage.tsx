import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLogin } from '../../hooks/useAuth';
import type { ILoginPayload } from '../../types/user';
import './LoginPage.css';

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useLogin()

  // Куда вернуться после входа (страница, с которой отправили на логин)
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [form, setForm] = useState<ILoginPayload>({ email: '', password: '' })

  const handleSubmit = (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault()
    login.mutate(form, {
      onSuccess: () => navigate(from, { replace: true }),
    })
  }

  return (
    <main className="login-page">
      <div className="container">
        <h1 className="login-page__title">Вход</h1>
        <form className="login-page__form" onSubmit={handleSubmit} noValidate>
          <div className="login-page__field">
            <label className="login-page__label" htmlFor="login-email">Email</label>
            <input
              className="login-page__input"
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(evt) => setForm({ ...form, email: evt.target.value })}
            />
          </div>
          <div className="login-page__field">
            <label className="login-page__label" htmlFor="login-password">Пароль</label>
            <input
              className="login-page__input"
              id="login-password"
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(evt) => setForm({ ...form, password: evt.target.value })}
            />
          </div>
          {login.isError && (
            <p className="login-page__error" role="alert">{login.error.message}</p>
          )}
          <button className="login-page__submit" type="submit" disabled={login.isPending}>
            {login.isPending ? 'Входим…' : 'Войти'}
          </button>
        </form>
        <p className="login-page__hint">
          Нет аккаунта? <Link to="/register">Зарегистрируйтесь</Link>
        </p>
      </div>
    </main>
  )
}

export default LoginPage