import { describe, expect, it } from 'vitest'
import { formatPrice, haggle, priceFor, sliderToOpenness, tiltToOpenness } from './haggle'

describe('tiltToOpenness', () => {
  it.each([
    [60, 1],
    [35, 0.5],
    [10, 0],
  ])('maps %d degrees to %d', (degrees, expected) => {
    expect(tiltToOpenness(degrees)).toBeCloseTo(expected)
  })

  it('stays within 0 and 1 outside the range', () => {
    expect(tiltToOpenness(-90)).toBe(0)
    expect(tiltToOpenness(180)).toBe(1)
  })

  it('treats a broken reading as open', () => {
    expect(tiltToOpenness(NaN)).toBe(1)
  })
})

describe('sliderToOpenness', () => {
  it.each([
    [0, 1],
    [50, 0.5],
    [100, 0],
  ])('maps slider %d to %d', (percentClosed, expected) => {
    expect(sliderToOpenness(percentClosed)).toBe(expected)
  })

  it.each([
    [10, 'calm'],
    [11, 'suspicious'],
    [30, 'suspicious'],
    [31, 'bargaining'],
    [50, 'bargaining'],
    [51, 'guilt'],
    [70, 'guilt'],
    [71, 'panic'],
    [90, 'panic'],
    [91, 'broke'],
  ])('at slider %d the mood is %s', (percentClosed, mood) => {
    expect(haggle(sliderToOpenness(percentClosed)).offer.mood).toBe(mood)
  })
})

describe('priceFor', () => {
  it('runs from the full price down to 99 cents', () => {
    expect(priceFor(1)).toBe(9999)
    expect(priceFor(0)).toBe(99)
  })

  it('always gives whole cents and never rises as the lid closes', () => {
    let last = Infinity
    for (let step = 100; step >= 0; step--) {
      const price = priceFor(step / 100)
      expect(Number.isInteger(price)).toBe(true)
      expect(price).toBeLessThanOrEqual(last)
      last = price
    }
  })
})

describe('formatPrice', () => {
  it.each([
    [9999, '$99.99'],
    [2050, '$20.50'],
    [99, '$0.99'],
  ])('formats %d cents as %s', (cents, expected) => {
    expect(formatPrice(cents)).toBe(expected)
  })
})

describe('haggle', () => {
  it.each([
    [1, 'calm'],
    [0.9, 'calm'],
    [0.89, 'suspicious'],
    [0.7, 'suspicious'],
    [0.69, 'bargaining'],
    [0.5, 'bargaining'],
    [0.49, 'guilt'],
    [0.3, 'guilt'],
    [0.29, 'panic'],
    [0.1, 'panic'],
    [0.09, 'broke'],
    [0, 'broke'],
  ])('at openness %d the mood is %s', (openness, mood) => {
    expect(haggle(openness).offer.mood).toBe(mood)
  })

  it('gets smug and charges full price when you come back', () => {
    const scared = haggle(0)
    expect(scared.offer.priceCents).toBe(99)
    const back = haggle(0.95, scared)
    expect(back.offer.mood).toBe('smug')
    expect(back.offer.priceCents).toBe(9999)
  })

  it('stays calm after a small wobble', () => {
    expect(haggle(1, haggle(0.8)).offer.mood).toBe('calm')
  })

  it('remembers a scare on the way back up', () => {
    const back = [0.2, 0.6, 0.8, 1].reduce(
      (state, openness) => haggle(openness, state),
      haggle(1),
    )
    expect(back.offer.mood).toBe('smug')
  })
})
