import type { UnoCard, UnoNonWildColor, UnoValue } from './types'
import { shuffleInPlace, uid } from './utils'

const COLORS: UnoNonWildColor[] = ['red', 'yellow', 'green', 'blue']

export function createUnoDeck(): UnoCard[] {
  const deck: UnoCard[] = []

  for (const color of COLORS) {
    // One 0
    deck.push({ id: uid('c'), color, value: 0 })
    // Two each 1-9
    for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9] as const) {
      deck.push({ id: uid('c'), color, value: v })
      deck.push({ id: uid('c'), color, value: v })
    }
    // Two each action
    for (const action of ['skip', 'reverse', 'draw2'] as const) {
      deck.push({ id: uid('c'), color, value: action })
      deck.push({ id: uid('c'), color, value: action })
    }
  }

  // Wilds
  for (let i = 0; i < 4; i++) deck.push({ id: uid('c'), color: 'wild', value: 'wild' })
  for (let i = 0; i < 4; i++) deck.push({ id: uid('c'), color: 'wild', value: 'wild4' })

  // 108 total
  return shuffleInPlace(deck)
}

export function drawFromDeck(state: { deck: UnoCard[]; discard: UnoCard[] }, count = 1): UnoCard[] {
  const drawn: UnoCard[] = []
  for (let i = 0; i < count; i++) {
    if (state.deck.length === 0) {
      reshuffleFromDiscardIntoDeck(state)
    }
    const c = state.deck.pop()
    if (!c) break
    drawn.push(c)
  }
  return drawn
}

export function reshuffleFromDiscardIntoDeck(state: { deck: UnoCard[]; discard: UnoCard[] }) {
  // Keep the top discard card; shuffle the rest into deck
  if (state.discard.length <= 1) return
  const top = state.discard[state.discard.length - 1]
  const rest = state.discard.slice(0, -1)
  state.discard = [top]
  shuffleInPlace(rest)
  state.deck.push(...rest)
}

export function isNumberCard(v: UnoValue): v is 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 {
  return typeof v === 'number'
}

export function randomColor(): UnoNonWildColor {
  return COLORS[Math.floor(Math.random() * COLORS.length)]
}

