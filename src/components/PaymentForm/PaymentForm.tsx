import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import FormattedInput from '../FormattedInput/FormattedInput'
import { formatCardExpiry, formatCardNumber, formatCvv } from '../../utils/formatCardNumber'
import './PaymentForm.css'

interface IPaymentFormProps {
  onClose: () => void
}

function PaymentForm({ onClose }: IPaymentFormProps) {
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')

  // Ссылки на диалог для управления фокусом и фокус-ловушки
  const dialogRef = useRef<HTMLFormElement>(null)

  // Блокируем прокрутку страницы за модальным окном на время его открытия
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  // При открытии переводим фокус в первое поле формы,
  // при закрытии (размонтировании) возвращаем фокус не туда, куда он «упал»,
  // а на кнопку, открывшую модалку
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    dialogRef.current?.querySelector<HTMLInputElement>('input')?.focus()
    return () => opener?.focus()
  }, [])

  useEffect(() => {
    const handleKeyDown = (evt: KeyboardEvent) => {
      // Закрытие модалки по Escape
      if (evt.key === 'Escape') {
        onClose()
        return
      }
      // Фокус-ловушка: Tab и Shift+Tab не должны покидать диалог
      if (evt.key !== 'Tab' || !dialogRef.current) return
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, input',
      )
      // В диалоге нет интерактивных элементов — ловушка не нужна
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const current = document.activeElement
      // Shift+Tab с первого элемента переводит фокус на последний,
      // Tab с последнего — на первый: фокус зацикливается внутри диалога
      if (evt.shiftKey && current === first) {
        evt.preventDefault();
        last.focus();
      } else if (!evt.shiftKey && current === last) {
        evt.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleSubmit = (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault()
  }

  return (
    <div className="payment-form">
      <div className="payment-form__backdrop" aria-hidden="true" />
      <form
        ref={dialogRef}
        className="payment-form__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-form-title"
        onSubmit={handleSubmit}
      >
        <button
          type="button"
          className="payment-form__close"
          aria-label="Закрыть форму оплаты"
          onClick={onClose}
        >
          ✕
        </button>
        <h2 id="payment-form-title" className="payment-form__title">Оплата заказа</h2>
        <div className="payment-form__card" aria-hidden="true">
          <p className="payment-form__card-number">
            {cardNumber || '•••• •••• •••• ••••'}
          </p>
          <dl className="payment-form__card-fields">
            <dt className="payment-form__card-caption payment-form__card-caption--holder">Держатель карты</dt>
            <dd className="payment-form__card-value payment-form__card-value--holder">INTERNET SHOP</dd>
            <dt className="payment-form__card-caption payment-form__card-caption--expiry">Срок</dt>
            <dd className="payment-form__card-value payment-form__card-value--expiry">{expiry || '••/••'}</dd>
            <dt className="payment-form__card-caption payment-form__card-caption--cvv">CVV</dt>
            <dd className="payment-form__card-value payment-form__card-value--cvv">•••</dd>
          </dl>
        </div>
        <label className="payment-form__label" htmlFor="card-number">
          Введите номер карты
          <FormattedInput
            id="card-number"
            name="card-number"
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            maxLength={19}
            placeholder="0000 0000 0000 0000"
            format={formatCardNumber}
            value={cardNumber}
            onChange={setCardNumber}
          />
        </label>
        <div className="payment-form__row">
          <label className="payment-form__label" htmlFor="card-expiry">
            Месяц и год
            <FormattedInput
              id="card-expiry"
              name="card-expiry"
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="ММ/ГГ"
              format={formatCardExpiry}
              value={expiry}
              onChange={setExpiry}
            />
          </label>
          <label className="payment-form__label" htmlFor="card-cvv">
            CVV
            <FormattedInput
              id="card-cvv"
              name="card-cvv"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder="123"
              maxLength={3}
              format={formatCvv}
              value={cvv}
              onChange={setCvv}
            />
          </label>
        </div>
        <button type="submit" className="payment-form__submit">
          Оплатить
        </button>
      </form>
    </div>
  )
}

export default PaymentForm
