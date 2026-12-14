import { useState } from 'react'
import type { FormEvent } from 'react'
import FormattedInput from '../FormattedInput/FormattedInput'
import { formatCardExpiry, formatCardNumber, formatCvv } from '../../utils/formatCardNumber'
import closeIcon from '../../img/close.svg'
import './PaymentForm.css'

interface IPaymentFormProps {
  onClose: () => void
}

function PaymentForm({ onClose }: IPaymentFormProps) {
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
  }

  return (
    <form className="payment-form" onSubmit={handleSubmit}>
      <button
        type="button"
        className="payment-form__close"
        aria-label="Закрыть форму оплаты"
        onClick={onClose}
      >
        <img src={closeIcon} alt="" width="16" height="16" />
      </button>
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
  )
}

export default PaymentForm
