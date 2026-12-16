import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRegister } from '../../hooks/useAuth'
import type { IRegisterPayload } from '../../types/user'
import './RegisterPage.css'

function RegisterPage() {
  const navigate = useNavigate()
  const register = useRegister()

  const [form, setForm] = useState<IRegisterPayload>({ email: '', name: '', password: '' })
  const [confirmPassword, setConfirmPassword] = useState('')
  // Ошибки клиентской валидации показываются до отправки запроса
  const [validationError, setValidationError] = useState<string | null>(null)

  const handleSubmit = (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault()
    if (form.password.length < 6) {
      setValidationError('Пароль должен быть не короче 6 символов')
      return
    }
    if (form.password !== confirmPassword) {
      setValidationError('Пароли не совпадают')
      return
    }
    setValidationError(null)
    register.mutate(form, {
      onSuccess: () => navigate('/', { replace: true }),
    })
  }

  return (
    <main className="register-page">
      <div className="container">
        <h1 className="register-page__title">Регистрация</h1>
        <form className="register-page__form" onSubmit={handleSubmit} noValidate>
          <div className="register-page__field">
            <label className="register-page__label" htmlFor="register-name">Имя</label>
            <input
              className="register-page__input"
              id="register-name"
              type="text"
              name="name"
              autoComplete="name"
              required
              value={form.name}
              onChange={(evt) => setForm({ ...form, name: evt.target.value })}
            />
          </div>
          <div className="register-page__field">
            <label className="register-page__label" htmlFor="register-email">Email</label>
            <input
              className="register-page__input"
              id="register-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(evt) => setForm({ ...form, email: evt.target.value })}
            />
          </div>
          <div className="register-page__field">
            <label className="register-page__label" htmlFor="register-password">Пароль</label>
            <input
              className="register-page__input"
              id="register-password"
              type="password"
              name="password"
              autoComplete="new-password"
              required
              value={form.password}
              onChange={(evt) => setForm({ ...form, password: evt.target.value })}
            />
          </div>
          <div className="register-page__field">
            <label className="register-page__label" htmlFor="register-confirm">Повторите пароль</label>
            <input
              className="register-page__input"
              id="register-confirm"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(evt) => setConfirmPassword(evt.target.value)}
            />
          </div>
          {(validationError !== null || register.isError) && (
            <p className="register-page__error" role="alert">
              {validationError ?? register.error?.message}
            </p>
          )}
          <button className="register-page__submit" type="submit" disabled={register.isPending}>
            {register.isPending ? 'Регистрируем…' : 'Зарегистрироваться'}
          </button>
        </form>
        <p className="register-page__hint">
          Уже есть аккаунт? <Link to="/login">Войдите</Link>
        </p>
      </div>
    </main>
  )
}

export default RegisterPage