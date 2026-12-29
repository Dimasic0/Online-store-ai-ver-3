import { formatPrice } from './formatPrice'

describe('formatPrice', () => {
  it('форматирует цену с разделителями разрядов и знаком ₽', () => {
    expect(formatPrice(1000)).toBe('1\u00A0000 ₽')
  })

  it('не добавляет разделители для коротких чисел', () => {
    expect(formatPrice(99)).toBe('99 ₽')
  })
})
