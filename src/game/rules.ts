import type { Player, UnoCard, UnoNonWildColor, UnoValue } from './types'
import { isNumberCard } from './deck'

export function isWild(value: UnoValue): value is 'wild' | 'wild4' {
  return value === 'wild' || value === 'wild4'
}

export function isAction(value: UnoValue): value is 'skip' | 'reverse' | 'draw2' {
  return value === 'skip' || value === 'reverse' || value === 'draw2'
}

export function topDiscard(discard: UnoCard[]) {
  return discard[discard.length - 1]
}

export function cardMatches(
  card: UnoCard,
  top: UnoCard,
  currentColor: UnoNonWildColor,
): boolean {
  if (card.color === 'wild') return true
  if (card.color === currentColor) return true
  // match by value/symbol
  return card.value === top.value
}

export function hasAnyColorMatch(hand: UnoCard[], color: UnoNonWildColor): boolean {
  return hand.some((c) => c.color !== 'wild' && c.color === color)
}

export function isWildDrawFourLegal(args: {
  hand: UnoCard[]
  card: UnoCard
  currentColor: UnoNonWildColor
}): boolean {
  const { hand, card, currentColor } = args
  if (!(card.color === 'wild' && card.value === 'wild4')) return false
  // Official rule: only if you have no card matching currentColor
  return !hasAnyColorMatch(hand, currentColor)
}

export function playableCards(args: {
  hand: UnoCard[]
  top: UnoCard
  currentColor: UnoNonWildColor
}): UnoCard[] {
  const { hand, top, currentColor } = args
  return hand.filter((c) => {
    if (c.color === 'wild' && c.value === 'wild4') {
      return isWildDrawFourLegal({ hand, card: c, currentColor })
    }
    return cardMatches(c, top, currentColor)
  })
}

export function cardLabel(card: UnoCard) {
  if (isNumberCard(card.value)) return String(card.value)
  if (card.value === 'draw2') return '+2'
  if (card.value === 'wild4') return '+4'
  if (card.value === 'reverse') return '↺'
  if (card.value === 'skip') return '⦸'
  if (card.value === 'wild') return 'W'
  return String(card.value)
}

export function countColors(hand: UnoCard[]): Record<UnoNonWildColor, number> {
  const counts: Record<UnoNonWildColor, number> = { red: 0, yellow: 0, green: 0, blue: 0 }
  for (const c of hand) {
    if (c.color !== 'wild') counts[c.color] += 1
  }
  return counts
}

export function bestColorForHand(hand: UnoCard[]): UnoNonWildColor {
  const counts = countColors(hand)
  const entries = Object.entries(counts) as Array<[UnoNonWildColor, number]>
  entries.sort((a, b) => b[1] - a[1])
  return entries[0][0]
}

export function nextPlayerIndex(playerCount: number, from: number, direction: 1 | -1) {
  const n = playerCount
  return (from + direction + n) % n
}

export function peekNextPlayer(players: Player[], from: number, direction: 1 | -1) {
  return players[nextPlayerIndex(players.length, from, direction)]
}

