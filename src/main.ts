import '@fontsource-variable/bricolage-grotesque/wght.css'
import './style.css'
import { formatPrice, haggle, sliderToOpenness } from './haggle'
import { createReels } from './reels'

function find<T extends HTMLElement>(id: string, type: new () => T): T {
  const element = document.getElementById(id)
  if (!(element instanceof type)) throw new Error(`#${id} is missing from index.html`)
  return element
}

const lid = find('lid', HTMLDivElement)
const headline = find('headline', HTMLHeadingElement)
const priceText = find('price-text', HTMLSpanElement)
const button = find('offer', HTMLButtonElement)
const reply = find('reply', HTMLParagraphElement)
const slider = find('closing', HTMLInputElement)
const rollTo = createReels(find('reels', HTMLSpanElement))

let state = haggle(1)

function render(openness: number): void {
  const { mood, priceCents, headline: line, button: label } = state.offer
  const price = formatPrice(priceCents)

  lid.style.setProperty('--closed', String(1 - openness))
  rollTo(priceCents)
  priceText.textContent = price
  slider.setAttribute('aria-valuetext', `${slider.value}% closed, ${price} a year`)

  // Only touch the words when the mood changes, so screen readers
  // hear each line once instead of on every step of the slider.
  if (document.body.dataset.mood !== mood) {
    document.body.dataset.mood = mood
    headline.textContent = line
    button.textContent = label
    reply.textContent = ''
  }
}

function setOpenness(openness: number): void {
  state = haggle(openness, state)
  render(openness)
}

function readSlider(): void {
  setOpenness(sliderToOpenness(slider.valueAsNumber))
}

slider.addEventListener('input', readSlider)
button.addEventListener('click', () => {
  reply.textContent = state.offer.reply
})

// The slider may have been moved while this script was loading.
readSlider()
