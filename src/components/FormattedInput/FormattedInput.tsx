import { useState } from 'react'
import type { ChangeEvent, InputHTMLAttributes } from 'react'

interface IFormattedInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value?: string
  onChange?: (value: string) => void
  format?: (text: string) => string
}

function FormattedInput({
  value,
  onChange,
  format,
  ...rest
}: IFormattedInputProps) {
  const [formattedValue, setFormattedValue] = useState(value)

  const handleChange = (evt: ChangeEvent<HTMLInputElement>) => {
    const nextValue = evt.target.value
    const formatted = format ? format(nextValue) : nextValue
    setFormattedValue(formatted)
    onChange?.(formatted)
  }

  return (
    <input
      className="formatted-input"
      value={formattedValue}
      onChange={handleChange}
      {...rest}
    />
  )
}

export default FormattedInput
export type { IFormattedInputProps }
