import type { AiLevel, GameState, UnoCard, UnoNonWildColor } from './types'
import { bestColorForHand } from './rules'
import { playableCards, topDiscard } from './rules'

export type AiDecision =
  | { kind: 'play'; cardId: string; chosenColor?: UnoNonWildColor }
  | { kind: 'draw' }
  | { kind: 'callUno' }

function preferActionThenWild(cards: UnoCard[]) {
  const score = (c: UnoCard) => {
    if (typeof c.value === 'number') return 0
    if (c.value === 'skip' || c.value === 'reverse') return 2
    if (c.value === 'draw2') return 3
    if (c.value === 'wild') return 1
    if (c.value === 'wild4') return 4
    return 0
  }
  return cards.slice().sort((a, b) => score(b) - score(a))
}

function strategicPick(cards: UnoCard[], currentColor: UnoNonWildColor) {
  // Hard: prefer cards that shift away from currentColor to a color we dominate.
  // Basic heuristic: prefer action cards, then a color that we have most of, but not the current color.
  const best = bestColorForHand(cards)
  const score = (c: UnoCard) => {
    let s = 0
    if (typeof c.value !== 'number') s += 2
    if (c.value === 'draw2') s += 2
    if (c.color === 'wild') s += 3
    if (c.color !== 'wild') {
      if (c.color === best) s += 2
      if (c.color === currentColor) s -= 1
    }
    return s
  }
  return cards.slice().sort((a, b) => score(b) - score(a))
}

export function decideAiMove(args: { state: GameState; playerIndex: number; level: AiLevel }): AiDecision {
  const { state, playerIndex, level } = args
  const player = state.players[playerIndex]
  const top = topDiscard(state.discard)
  if (!top) return { kind: 'draw' }

  // UNO call: if AI just ended up with 1 card (obligation), call it immediately.
  if (state.unoRequiredPlayerId === player.id && state.unoCalledByPlayerId !== player.id) {
    return { kind: 'callUno' }
  }

  const playable = playableCards({ hand: player.hand, top, currentColor: state.currentColor })
  if (playable.length === 0) return { kind: 'draw' }

  let choice: UnoCard
  if (level === 'easy') {
    choice = playable[Math.floor(Math.random() * playable.length)]
  } else if (level === 'medium') {
    choice = preferActionThenWild(playable)[0]
  } else {
    choice = strategicPick(playable, state.currentColor)[0]
  }

  const chosenColor =
    choice.color === 'wild'
      ? bestColorForHand(player.hand) // after removing wild, still fine heuristic
      : undefined

  return { kind: 'play', cardId: choice.id, chosenColor }
}

