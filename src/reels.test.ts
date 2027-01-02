import { describe, expect, it } from 'vitest'
import { priceDigits } from './reels'

describe('priceDigits', () => {
  it.each([
    [9999, [9, 9, 9, 9]],
    [2050, [2, 0, 5, 0]],
    [907, [0, 9, 0, 7]],
    [99, [0, 0, 9, 9]],
    [0, [0, 0, 0, 0]],
  ])('splits %d', (cents, digits) => {
    expect(priceDigits(cents)).toEqual(digits)
  })

  it.each([-1, 10000, 1.5, NaN])('refuses %d', (cents) => {
    expect(() => priceDigits(cents)).toThrow(RangeError)
  })
})
