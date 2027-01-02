/**
 * The haggling logic: how far the "lid" is open decides the price and the mood.
 * Pure functions only: no DOM, no sensors, no timers.
 */

/** Phone tilt (degrees) at or above which the lid counts as fully open. */
export const OPEN_TILT = 60
/** Phone tilt (degrees) at or below which the lid counts as closed. */
export const CLOSED_TILT = 10

export const FULL_PRICE_CENTS = 9999
export const LOWEST_PRICE_CENTS = 99

/** Openness at or above which the paywall relaxes. */
const RELAXED_FROM = 0.9
/** Openness below which leaving counts as a real scare. */
const SCARED_BELOW = 0.5

export type Mood =
  | 'calm'
  | 'suspicious'
  | 'bargaining'
  | 'guilt'
  | 'panic'
  | 'broke'
  | 'smug'

export interface Offer {
  readonly mood: Mood
  readonly priceCents: number
  readonly headline: string
  readonly button: string
  /** What it says when the button is pressed. Nothing is ever sold. */
  readonly reply: string
}

export interface Haggle {
  readonly offer: Offer
  /** True once the visitor nearly left; coming back then makes it smug. */
  readonly wasScared: boolean
}

const COPY: Record<Mood, Pick<Offer, 'headline' | 'button' | 'reply'>> = {
  calm: {
    headline: 'Clingy Pro',
    button: 'Continue',
    reply: 'there is no Pro. i just like the company.',
  },
  suspicious: {
    headline: 'why are we tilting?',
    button: 'Sit back up',
    reply: 'you pressed it, but you are still tilting.',
  },
  bargaining: {
    headline: 'ok, we can talk about this.',
    button: "Let's talk",
    reply: 'great. i have prepared 40 slides.',
  },
  guilt: {
    headline: 'i told my mum about you.',
    button: 'Meet my mum',
    reply: 'she is making rice. do not be late.',
  },
  panic: {
    headline: 'PUT ME BACK UP',
    button: 'I WILL CHANGE',
    reply: 'I HAVE ALREADY CHANGED. LOOK AT ME.',
  },
  broke: {
    headline: 'fine. this is my lunch money.',
    button: 'Take it',
    reply: 'keep it. i was not hungry anyway.',
  },
  smug: {
    headline: 'knew it.',
    button: 'Continue',
    reply: 'the discount? what discount?',
  },
}

/** Limits a value to 0..1. Anything that isn't a number counts as open. */
function clampOpenness(value: number): number {
  if (Number.isNaN(value)) return 1
  return Math.min(1, Math.max(0, value))
}

/** Turns a phone tilt in degrees (0 flat, 90 upright) into openness, 0..1. */
export function tiltToOpenness(degrees: number): number {
  return clampOpenness((degrees - CLOSED_TILT) / (OPEN_TILT - CLOSED_TILT))
}

/** Turns the slider (0 open, 100 closed) into openness, 0..1. */
export function sliderToOpenness(percentClosed: number): number {
  // Subtract first: 1 - 90 / 100 is 0.09999999999999998, just under the panic limit.
  return clampOpenness((100 - percentClosed) / 100)
}

/** Price in whole cents for an openness of 0 (closed) to 1 (open). */
export function priceFor(openness: number): number {
  const range = FULL_PRICE_CENTS - LOWEST_PRICE_CENTS
  return Math.round(LOWEST_PRICE_CENTS + range * clampOpenness(openness))
}

/** Formats whole cents as dollars: 9999 becomes "$99.99". */
export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}

function moodFor(openness: number, wasScared: boolean): Mood {
  if (openness >= RELAXED_FROM) return wasScared ? 'smug' : 'calm'
  if (openness >= 0.7) return 'suspicious'
  if (openness >= SCARED_BELOW) return 'bargaining'
  if (openness >= 0.3) return 'guilt'
  if (openness >= 0.1) return 'panic'
  return 'broke'
}

/** Works out the next offer. Pass the previous result so it remembers a scare. */
export function haggle(openness: number, previous?: Haggle): Haggle {
  const open = clampOpenness(openness)
  const wasScared = (previous?.wasScared ?? false) || open < SCARED_BELOW
  const mood = moodFor(open, wasScared)
  // Relaxed means full price: no discount for a small wobble.
  const priceCents = open >= RELAXED_FROM ? FULL_PRICE_CENTS : priceFor(open)
  return { offer: { mood, priceCents, ...COPY[mood] }, wasScared }
}
