import type { GameAction, GameState, UnoCard, UnoNonWildColor } from './types'
import { drawFromDeck } from './deck'
import { chooseColorForWildFallback, createInitialState, startNewGame } from './state'
import { cardMatches, isAction, isWild, isWildDrawFourLegal, nextPlayerIndex, playableCards, topDiscard } from './rules'
import { uid } from './utils'

function cloneState(state: GameState): GameState {
  // structuredClone is not always available/typed the same across environments; do a safe deep-ish clone.
  return {
    ...state,
    players: state.players.map((p) => ({ ...p, hand: p.hand.slice() })),
    deck: state.deck.slice(),
    discard: state.discard.slice(),
    settings: { ...state.settings },
    pendingWildChoice: state.pendingWildChoice ? { ...state.pendingWildChoice } : null,
    pendingDrawnPlayChoice: state.pendingDrawnPlayChoice ? { ...state.pendingDrawnPlayChoice } : null,
    toasts: state.toasts.slice(),
    stats: { ...state.stats },
  }
}

function currentPlayer(state: GameState) {
  return state.players[state.currentPlayerIndex]
}

function advanceTurn(state: GameState, steps = 1) {
  let idx = state.currentPlayerIndex
  for (let i = 0; i < steps; i++) {
    idx = nextPlayerIndex(state.players.length, idx, state.direction)
  }
  state.currentPlayerIndex = idx
}

function setStatusForTurn(state: GameState) {
  const p = currentPlayer(state)
  state.statusText = `${p.name}'s turn.`
}

function requireUnoIfNeeded(state: GameState, playerId: string) {
  const p = state.players.find((x) => x.id === playerId)
  if (!p) return
  if (p.hand.length === 1) {
    state.unoRequiredPlayerId = playerId
    state.unoCalledByPlayerId = null
  } else {
    state.unoRequiredPlayerId = null
    state.unoCalledByPlayerId = null
  }
}

function applyUnoPenaltyIfMissed(state: GameState) {
  if (!state.unoRequiredPlayerId) return
  if (state.unoCalledByPlayerId === state.unoRequiredPlayerId) return
  const offender = state.players.find((p) => p.id === state.unoRequiredPlayerId)
  if (!offender) return
  const drawn = drawFromDeck(state, 2)
  offender.hand.push(...drawn)
  state.statusText = `${offender.name} missed UNO! Drew 2 penalty cards.`
  state.unoRequiredPlayerId = null
  state.unoCalledByPlayerId = null
  
  // Add toast for rule explanation
  state.toasts.push({
    id: uid('toast'),
    message: 'You forgot to call UNO! Draw 2 cards.',
    type: 'warning',
    duration: 4000,
  })
  state.stats.drawPenalties += 1
  state.stats.biggestDrawPenalty = Math.max(state.stats.biggestDrawPenalty, 2)
}

function checkWin(state: GameState, playerId: string) {
  const p = state.players.find((x) => x.id === playerId)
  if (!p) return
  if (p.hand.length === 0) {
    state.phase = 'finished'
    state.winnerPlayerId = playerId
    state.statusText = `${p.name} wins!`
    state.toasts.push({
      id: uid('toast'),
      message: `${p.name} wins!`,
      type: 'success',
      duration: 5000,
    })
  }
}

function removeCardFromHand(hand: UnoCard[], cardId: string): UnoCard | null {
  const idx = hand.findIndex((c) => c.id === cardId)
  if (idx === -1) return null
  const [card] = hand.splice(idx, 1)
  return card ?? null
}

function startDrawnPlayChoiceIfNeeded(state: GameState, playerId: string, cardId: string) {
  const p = state.players.find((x) => x.id === playerId)
  if (!p) return
  const c = p.hand.find((x) => x.id === cardId)
  if (!c) return
  const top = topDiscard(state.discard)
  if (!top) return
  const playable = c.color === 'wild' && c.value === 'wild4'
    ? isWildDrawFourLegal({ hand: p.hand, card: c, currentColor: state.currentColor })
    : cardMatches(c, top, state.currentColor)
  if (playable) {
    state.pendingDrawnPlayChoice = { playerId, cardId }
    state.statusText = `You drew a playable card. Play it or keep it.`
  } else {
    state.pendingDrawnPlayChoice = null
  }
}

function playCardInternal(state: GameState, args: { playerId: string; cardId: string; chosenColor?: UnoNonWildColor }) {
  const p = state.players.find((x) => x.id === args.playerId)
  if (!p) return
  const top = topDiscard(state.discard)
  if (!top) return

  const card = p.hand.find((c) => c.id === args.cardId)
  if (!card) return

  // Validate play
  if (card.color === 'wild' && card.value === 'wild4') {
    if (!isWildDrawFourLegal({ hand: p.hand, card, currentColor: state.currentColor })) {
      state.statusText = `Illegal Wild Draw Four (you have a matching color).`
      state.toasts.push({
        id: uid('toast'),
        message: 'Wild Draw Four can only be played if you have no card matching the current color.',
        type: 'error',
        duration: 4000,
      })
      return
    }
  } else if (!cardMatches(card, top, state.currentColor)) {
    state.statusText = `That card can't be played.`
    state.toasts.push({
      id: uid('toast'),
      message: 'Cards must match the top card by color or value.',
      type: 'error',
      duration: 3000,
    })
    return
  }

  // UNO obligation from previous turn resolves when next player acts.
  applyUnoPenaltyIfMissed(state)

  // Remove from hand, put on discard
  const removed = removeCardFromHand(p.hand, args.cardId)
  if (!removed) return
  state.discard.push(removed)

  // Handle color update / pending wild choice
  if (removed.color === 'wild') {
    if (args.chosenColor) {
      state.currentColor = args.chosenColor
      state.pendingWildChoice = null
    } else {
      // UI must choose color
      state.pendingWildChoice = { playerId: p.id, cardId: removed.id, kind: removed.value === 'wild4' ? 'wild4' : 'wild' }
      state.statusText = `Choose a color.`
      return // don't advance turn yet
    }
  } else {
    state.currentColor = removed.color
  }

  // Update stats
  state.stats.cardsPlayed += 1
  if (isAction(removed.value) || isWild(removed.value)) {
    state.stats.actionCardsPlayed += 1
  }
  if (isWild(removed.value)) {
    state.stats.wildCardsPlayed += 1
  }

  // Apply action effects
  let skipSteps = 1
  if (isAction(removed.value)) {
    if (removed.value === 'reverse') {
      state.direction = (state.direction === 1 ? -1 : 1) as 1 | -1
      // With 2 players, reverse acts like skip (common UNO rule)
      if (state.players.length === 2) skipSteps = 2
      state.statusText = `${p.name} played Reverse.`
      if (state.coachModeActive && p.type === 'human') {
        state.toasts.push({
          id: uid('toast'),
          message: 'Reverse changes play direction.',
          type: 'info',
          duration: 3000,
        })
      }
    }
    if (removed.value === 'skip') {
      skipSteps = 2
      state.statusText = `${p.name} played Skip.`
      if (state.coachModeActive && p.type === 'human') {
        state.toasts.push({
          id: uid('toast'),
          message: 'Skip makes the next player lose their turn.',
          type: 'info',
          duration: 3000,
        })
      }
    }
    if (removed.value === 'draw2') {
      const targetIdx = nextPlayerIndex(state.players.length, state.currentPlayerIndex, state.direction)
      const target = state.players[targetIdx]
      target.hand.push(...drawFromDeck(state, 2))
      skipSteps = 2
      state.statusText = `${p.name} played +2. ${target.name} draws 2 and is skipped.`
      if (state.coachModeActive && p.type === 'human') {
        state.toasts.push({
          id: uid('toast'),
          message: 'Draw Two makes the next player draw 2 cards and skip their turn.',
          type: 'info',
          duration: 4000,
        })
      }
    }
  }

  if (isWild(removed.value)) {
    if (removed.value === 'wild') {
      state.statusText = `${p.name} played Wild.`
      if (state.coachModeActive && p.type === 'human') {
        state.toasts.push({
          id: uid('toast'),
          message: 'Wild cards let you choose the next color.',
          type: 'info',
          duration: 3000,
        })
      }
    }
    if (removed.value === 'wild4') {
      const targetIdx = nextPlayerIndex(state.players.length, state.currentPlayerIndex, state.direction)
      const target = state.players[targetIdx]
      target.hand.push(...drawFromDeck(state, 4))
      skipSteps = 2
      state.statusText = `${p.name} played +4. ${target.name} draws 4 and is skipped.`
      if (state.coachModeActive && p.type === 'human') {
        state.toasts.push({
          id: uid('toast'),
          message: 'Wild Draw Four makes the next player draw 4 cards and skip their turn.',
          type: 'info',
          duration: 4000,
        })
      }
    }
  }

  requireUnoIfNeeded(state, p.id)
  if (state.unoRequiredPlayerId === p.id && state.coachModeActive && p.type === 'human') {
    state.toasts.push({
      id: uid('toast'),
      message: 'You have 1 card left! Press UNO before the next player acts.',
      type: 'warning',
      duration: 4000,
    })
  }
  checkWin(state, p.id)
  if (state.winnerPlayerId) return

  state.stats.turnsPlayed += 1
  advanceTurn(state, skipSteps)
  setStatusForTurn(state)
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'RESET_TO_SETUP') return createInitialState()

  if (action.type === 'NEW_GAME') {
    return startNewGame(action.config, state.settings, state)
  }

  const s = cloneState(state)

  if (action.type === 'TOGGLE_SETTING') {
    s.settings[action.key] = !s.settings[action.key]
    if (action.key === 'coachMode') {
      s.coachModeActive = s.settings.coachMode
    }
    return s
  }

  // Handle pause/resume
  if (action.type === 'PAUSE_GAME' && s.phase === 'playing') {
    s.phase = 'paused'
    return s
  }
  if (action.type === 'RESUME_GAME' && s.phase === 'paused') {
    s.phase = 'playing'
    return s
  }

  // Handle rules/tutorial
  if (action.type === 'SHOW_RULES') {
    s.showRules = true
    return s
  }
  if (action.type === 'HIDE_RULES') {
    s.showRules = false
    return s
  }
  if (action.type === 'START_TUTORIAL') {
    s.showTutorial = true
    s.tutorialStep = 0
    return s
  }
  if (action.type === 'NEXT_TUTORIAL_STEP') {
    if (s.tutorialStep !== null) {
      s.tutorialStep = s.tutorialStep + 1
      // Tutorial has 8 steps (we'll define this in the component)
      if (s.tutorialStep >= 8) {
        s.showTutorial = false
        s.tutorialStep = null
      }
    }
    return s
  }
  if (action.type === 'SKIP_TUTORIAL') {
    s.showTutorial = false
    s.tutorialStep = null
    s.coachModeActive = false
    s.settings.coachMode = false
    return s
  }

  // Handle toasts
  if (action.type === 'ADD_TOAST') {
    s.toasts.push(action.toast)
    return s
  }
  if (action.type === 'REMOVE_TOAST') {
    s.toasts = s.toasts.filter((t) => t.id !== action.id)
    return s
  }

  // Handle highlights/tooltips
  if (action.type === 'SET_HIGHLIGHTED_CARD') {
    s.highlightedCardId = action.cardId
    return s
  }
  if (action.type === 'SET_TOOLTIP') {
    s.tooltipText = action.text
    return s
  }

  // Handle stats
  if (action.type === 'UPDATE_STATS') {
    s.stats = { ...s.stats, ...action.stats }
    return s
  }

  if (s.phase !== 'playing') return s

  const p = currentPlayer(s)

  // If wild color is pending, only allow CHOOSE_WILD_COLOR
  if (s.pendingWildChoice && action.type !== 'CHOOSE_WILD_COLOR') return s
  // If drawn choice pending, only allow play/keep
  if (s.pendingDrawnPlayChoice && !['PLAY_DRAWN_CARD', 'KEEP_DRAWN_CARD'].includes(action.type)) return s

  switch (action.type) {
    case 'CALL_UNO': {
      if (s.unoRequiredPlayerId) {
        s.unoCalledByPlayerId = p.id
        s.statusText = `${p.name} called UNO!`
        s.toasts.push({
          id: uid('toast'),
          message: 'UNO! Remember to call UNO when you have 1 card left.',
          type: 'success',
          duration: 3000,
        })
      }
      return s
    }
    case 'DRAW_ONE': {
      // Only allow draw if player has no playable cards and no pending drawn choice
      const top = topDiscard(s.discard)
      if (!top) return s
      const playable = playableCards({ hand: p.hand, top, currentColor: s.currentColor })
      if (playable.length > 0) {
        s.statusText = `You have a playable card.`
        s.toasts.push({
          id: uid('toast'),
          message: 'You must play a card if you have one that matches.',
          type: 'warning',
          duration: 3000,
        })
        return s
      }

      applyUnoPenaltyIfMissed(s)
      const drawn = drawFromDeck(s, 1)
      if (drawn.length === 0) return s
      p.hand.push(...drawn)
      startDrawnPlayChoiceIfNeeded(s, p.id, drawn[0].id)
      if (!s.pendingDrawnPlayChoice) {
        // Must keep; end turn immediately
        requireUnoIfNeeded(s, p.id)
        advanceTurn(s, 1)
        setStatusForTurn(s)
      }
      return s
    }
    case 'PLAY_DRAWN_CARD': {
      if (!s.pendingDrawnPlayChoice) return s
      const { playerId, cardId } = s.pendingDrawnPlayChoice
      s.pendingDrawnPlayChoice = null
      // If it's wild, choose best color automatically for AI/human convenience; UI can still prompt if needed.
      const player = s.players.find((x) => x.id === playerId)
      const card = player?.hand.find((x) => x.id === cardId)
      const chosenColor =
        card && card.color === 'wild' ? chooseColorForWildFallback(player?.hand ?? []) : undefined
      playCardInternal(s, { playerId, cardId, chosenColor })
      return s
    }
    case 'KEEP_DRAWN_CARD': {
      s.pendingDrawnPlayChoice = null
      requireUnoIfNeeded(s, p.id)
      advanceTurn(s, 1)
      setStatusForTurn(s)
      return s
    }
    case 'CHOOSE_WILD_COLOR': {
      if (!s.pendingWildChoice) return s
      const pending = s.pendingWildChoice
      const player = s.players.find((x) => x.id === pending.playerId)
      if (!player) return s
      s.currentColor = action.color
      s.pendingWildChoice = null
      // After choosing color, apply effects for wild4 if needed (effects already applied in playCardInternal only after color is chosen),
      // but our playCardInternal returns early when chosenColor missing, so we need to continue the effect resolution now.
      // We can re-run playCardInternal with chosenColor, but the card is already on discard and removed from hand.
      // Instead, handle remaining effects here based on top card.
      const top = topDiscard(s.discard)
      if (!top) return s
      if (top.color !== 'wild') return s

      let skipSteps = 1
      if (top.value === 'wild4') {
        const targetIdx = nextPlayerIndex(s.players.length, s.currentPlayerIndex, s.direction)
        const target = s.players[targetIdx]
        target.hand.push(...drawFromDeck(s, 4))
        skipSteps = 2
        s.statusText = `${player.name} chose ${action.color}. ${target.name} draws 4 and is skipped.`
      } else {
        s.statusText = `${player.name} chose ${action.color}.`
      }

      requireUnoIfNeeded(s, player.id)
      checkWin(s, player.id)
      if (s.winnerPlayerId) return s
      advanceTurn(s, skipSteps)
      setStatusForTurn(s)
      return s
    }
    case 'PLAY_CARD': {
      playCardInternal(s, { playerId: p.id, cardId: action.cardId, chosenColor: action.chosenColor })
      return s
    }
    case 'TICK_AI': {
      // No-op here; AI lives outside and dispatches PLAY_CARD/DRAW_ONE/etc.
      return s
    }
    default:
      return s
  }
}

