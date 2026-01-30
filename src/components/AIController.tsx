import { useEffect, useRef } from 'react'
import { decideAiMove } from '../game/ai'
import { topDiscard } from '../game/rules'
import { useGame } from '../state/GameContext'

export function AIController() {
  const { state, dispatch } = useGame()
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current)

    if (state.phase !== 'playing') return
    if (state.pendingWildChoice) return
    if (state.pendingDrawnPlayChoice) return
    if (!topDiscard(state.discard)) return

    const current = state.players[state.currentPlayerIndex]
    if (current?.type !== 'ai') return

    // If the previous player (human) must call UNO, wait longer so they have time to click UNO
    const unoRequiredPlayer = state.unoRequiredPlayerId
      ? state.players.find((p) => p.id === state.unoRequiredPlayerId)
      : null
    const humanNeedsToCallUno =
      unoRequiredPlayer?.type === 'human' && state.unoCalledByPlayerId !== state.unoRequiredPlayerId
    const delayMs = humanNeedsToCallUno ? 3200 : 550

    timerRef.current = window.setTimeout(() => {
      const level = current.aiLevel ?? 'easy'
      const d = decideAiMove({ state, playerIndex: state.currentPlayerIndex, level })
      if (d.kind === 'callUno') dispatch({ type: 'CALL_UNO' })
      if (d.kind === 'draw') dispatch({ type: 'DRAW_ONE' })
      if (d.kind === 'play') dispatch({ type: 'PLAY_CARD', cardId: d.cardId, chosenColor: d.chosenColor })
    }, delayMs)

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [
    state,
    dispatch,
  ])

  return null
}

