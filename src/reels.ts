/** The price as rolling digits, like an old petrol pump. */

/** Splits whole cents into [tens, ones, tenths, hundredths]: 9999 is 9, 9, 9, 9. */
export function priceDigits(cents: number): [number, number, number, number] {
  if (!Number.isInteger(cents) || cents < 0 || cents > 9999) {
    throw new RangeError('cents must be a whole number from 0 to 9999')
  }
  return [
    Math.floor(cents / 1000),
    Math.floor(cents / 100) % 10,
    Math.floor(cents / 10) % 10,
    cents % 10,
  ]
}

function createReel(): HTMLElement {
  const reel = document.createElement('span')
  reel.className = 'reel'
  const strip = document.createElement('span')
  strip.className = 'strip'
  for (let digit = 0; digit <= 9; digit++) {
    const cell = document.createElement('span')
    cell.textContent = String(digit)
    strip.append(cell)
  }
  reel.append(strip)
  return reel
}

/** Fills `parent` with "$00.00" reels and returns a function that rolls them. */
export function createReels(parent: HTMLElement): (cents: number) => void {
  const reels = [createReel(), createReel(), createReel(), createReel()]
  const [tens, ones, tenths, hundredths] = reels
  parent.replaceChildren('$', tens, ones, '.', tenths, hundredths)

  return (cents) => {
    const digits = priceDigits(cents)
    reels.forEach((reel, i) => reel.style.setProperty('--digit', String(digits[i])))
    // "$9.99", not "$09.99"
    tens.classList.toggle('folded', digits[0] === 0)
  }
}
