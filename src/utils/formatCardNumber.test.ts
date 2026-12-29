import { formatCardExpiry, formatCardNumber, formatCvv } from './formatCardNumber'

describe('formatCardNumber', () => {
  it('группирует цифры по 4', () => {
    expect(formatCardNumber('12345678')).toBe('1234 5678')
  })

  it('отбрасывает нецифровые символы', () => {
    expect(formatCardNumber('12ab34')).toBe('1234')
  })

  it('ограничивает длину 16 цифрами', () => {
    const formatted = formatCardNumber('12345678901234569999')
    expect(formatted.replace(/\s/g, '')).toHaveLength(16)
  })
})

describe('formatCardExpiry', () => {
  it('не добавляет слэш, пока цифр не больше двух', () => {
    expect(formatCardExpiry('12')).toBe('12')
  })

  it('добавляет слэш после двух цифр', () => {
    expect(formatCardExpiry('1234')).toBe('12/34')
  })

  it('ограничивает длину 4 цифрами', () => {
    expect(formatCardExpiry('12345678')).toBe('12/34')
  })
})

describe('formatCvv', () => {
  it('оставляет только цифры', () => {
    expect(formatCvv('a1b2')).toBe('12')
  })

  it('ограничивает длину 3 цифрами', () => {
    expect(formatCvv('123456')).toBe('123')
  })
})
