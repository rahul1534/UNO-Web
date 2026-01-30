import { useEffect, useState } from 'react'
import type { UnoNonWildColor } from '../game/types'
import { isAction, playableCards, topDiscard } from '../game/rules'
import { useGame } from '../state/GameContext'
import styles from './GameBoard.module.css'
import { CardView } from './CardView'
import { ColorPickerModal } from './ColorPickerModal'
import { GameStatusBar } from './GameStatusBar'
import { PlayerHand } from './PlayerHand'
import { AIController } from './AIController'
import { SettingsRow } from './SettingsRow'
import { ToastContainer } from './ToastContainer'
import { RulesModal } from './RulesModal'
import { PauseMenu } from './PauseMenu'
import { PostGameSummary } from './PostGameSummary'

export function GameBoard() {
  const { state, dispatch } = useGame()
  const [invalidCardId, setInvalidCardId] = useState<string | null>(null)
  const me = state.players[state.currentPlayerIndex]
  const top = topDiscard(state.discard)
  const myPlayable =
    top && me?.type === 'human'
      ? new Set(playableCards({ hand: me.hand, top, currentColor: state.currentColor }).map((c) => c.id))
      : new Set<string>()

  const humanPlayer = state.players.find((p) => p.type === 'human')
  const canCallUno =
    state.phase === 'playing' &&
    state.unoRequiredPlayerId != null &&
    state.unoRequiredPlayerId === humanPlayer?.id &&
    state.unoCalledByPlayerId !== state.unoRequiredPlayerId

  const drawnChoiceOpen = state.pendingDrawnPlayChoice?.playerId === me?.id

  const isHumanTurn = state.phase === 'playing' && me?.type === 'human'

  const handlePlayCard = (cardId: string) => {
    if (!myPlayable.has(cardId)) {
      setInvalidCardId(cardId)
      setTimeout(() => setInvalidCardId(null), 500)
      return
    }
    dispatch({ type: 'SET_HIGHLIGHTED_CARD', cardId: null })
    dispatch({ type: 'SET_TOOLTIP', text: null })
    dispatch({ type: 'PLAY_CARD', cardId })
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.phase === 'playing') {
        dispatch({ type: 'PAUSE_GAME' })
      }
      if (e.key === 'u' || e.key === 'U') {
        if (canCallUno && state.phase === 'playing') {
          dispatch({ type: 'CALL_UNO' })
        }
      }
      if (e.key === 'd' || e.key === 'D') {
        if (isHumanTurn && !state.pendingWildChoice && !drawnChoiceOpen) {
          dispatch({ type: 'DRAW_ONE' })
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state.phase, canCallUno, isHumanTurn, state.pendingWildChoice, drawnChoiceOpen, dispatch])

  // Coach mode: highlight playable cards and show tooltips
  useEffect(() => {
    if (!state.coachModeActive || !isHumanTurn || !top) return
    const playable = playableCards({ hand: me?.hand ?? [], top, currentColor: state.currentColor })
    if (playable.length > 0 && playable.length <= 3) {
      // Highlight first playable card if few options
      dispatch({ type: 'SET_HIGHLIGHTED_CARD', cardId: playable[0].id })
      const card = playable[0]
      let tooltip = ''
      if (card.color === top.color) {
        tooltip = 'You can play this because it matches the color.'
      } else if (card.value === top.value) {
        tooltip = 'You can play this because it matches the value.'
      } else if (card.color === 'wild') {
        if (card.value === 'wild4') {
          tooltip = 'Wild Draw Four: choose a color and make the next player draw 4.'
        } else {
          tooltip = 'Wild card: choose any color for the next player to match.'
        }
      }
      if (isAction(card.value)) {
        if (card.value === 'skip') tooltip += ' This will skip the next player.'
        if (card.value === 'reverse') tooltip += ' This will reverse the play direction.'
        if (card.value === 'draw2') tooltip += ' This will make the next player draw 2 cards.'
      }
      if (tooltip) {
        dispatch({ type: 'SET_TOOLTIP', text: tooltip })
      }
    } else {
      dispatch({ type: 'SET_HIGHLIGHTED_CARD', cardId: null })
      dispatch({ type: 'SET_TOOLTIP', text: null })
    }
  }, [state.coachModeActive, isHumanTurn, top, me?.hand, state.currentColor, dispatch])

  return (
    <div className={styles.page}>
      <AIController />
      <ToastContainer />
      <RulesModal />
      <PauseMenu />
      <PostGameSummary />
      <GameStatusBar
        status={canCallUno ? 'Call UNO now! (before next player acts)' : state.statusText}
        direction={state.direction}
        currentColor={state.currentColor}
        canCallUno={canCallUno}
        onCallUno={() => dispatch({ type: 'CALL_UNO' })}
        onPause={() => dispatch({ type: 'PAUSE_GAME' })}
        onShowRules={() => dispatch({ type: 'SHOW_RULES' })}
        canPause={state.phase === 'playing'}
      />

      <div className={styles.table}>
        <section className={styles.opponents} aria-label="Opponents">
          {state.players.map((p, idx) => {
            if (idx === state.currentPlayerIndex) return null
            return (
              <div key={p.id} className={styles.opp}>
                <div className={styles.oppName}>
                  {p.name}
                  <span className={styles.oppMeta}>
                    {idx === state.currentPlayerIndex ? ' (turn)' : ''} · {p.hand.length}
                  </span>
                </div>
              </div>
            )
          })}
        </section>

        <section className={styles.center} aria-label="Piles">
          <div className={styles.piles}>
            <button
              type="button"
              className={styles.pile}
              onClick={() => dispatch({ type: 'DRAW_ONE' })}
              disabled={!isHumanTurn || state.pendingWildChoice !== null || drawnChoiceOpen}
              aria-label="Draw from deck"
            >
              <div className={styles.pileLabel}>Deck</div>
              <div className={styles.pileCount}>{state.deck.length}</div>
            </button>

            <div className={styles.pile} aria-label="Discard pile">
              <div className={styles.pileLabel}>Discard</div>
              {top ? (
                <CardView
                  card={top}
                  disabled
                  forcedColor={top.color === 'wild' ? (state.currentColor as UnoNonWildColor) : undefined}
                />
              ) : (
                <div className={styles.empty}>—</div>
              )}
            </div>
          </div>

          {drawnChoiceOpen ? (
            <div className={styles.drawChoice} aria-label="Drawn card choice">
              <button type="button" className={styles.choiceBtn} onClick={() => dispatch({ type: 'PLAY_DRAWN_CARD' })}>
                Play drawn card
              </button>
              <button
                type="button"
                className={[styles.choiceBtn, styles.choiceSecondary].join(' ')}
                onClick={() => dispatch({ type: 'KEEP_DRAWN_CARD' })}
              >
                Keep it
              </button>
            </div>
          ) : null}
        </section>

        <section className={styles.bottom} aria-label="Your hand">
          <PlayerHand
            title={me?.name ?? 'You'}
            cards={me?.hand ?? []}
            playableCardIds={myPlayable}
            isCurrentTurn={isHumanTurn}
            disabled={state.pendingWildChoice !== null || drawnChoiceOpen}
            highlightedCardId={state.highlightedCardId}
            invalidCardId={invalidCardId}
            onPlayCard={handlePlayCard}
          />
          {state.tooltipText && state.coachModeActive && (
            <div className={styles.tooltip} role="tooltip">
              {state.tooltipText}
            </div>
          )}

          <div className={styles.controls}>
            <button type="button" className={styles.ctrlBtn} onClick={() => dispatch({ type: 'RESET_TO_SETUP' })}>
              New game
            </button>
            <SettingsRow />
          </div>
        </section>
      </div>

      <ColorPickerModal
        open={state.pendingWildChoice?.playerId === me?.id}
        onPick={(color) => dispatch({ type: 'CHOOSE_WILD_COLOR', color })}
      />
    </div>
  )
}

