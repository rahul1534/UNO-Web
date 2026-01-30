import type { GameState, NewGameConfig, Player, SettingsState, UnoCard, UnoNonWildColor } from './types'
import { createUnoDeck, randomColor } from './deck'
import { bestColorForHand, topDiscard } from './rules'
import { uid } from './utils'

export const defaultSettings: SettingsState = {
  darkMode: false,
  soundEnabled: false,
  colorBlindMode: false,
  persistToLocalStorage: true,
  reduceMotion: false,
  coachMode: true,
  showTutorial: false,
}

function checkIsFirstGame(): boolean {
  try {
    return !localStorage.getItem('uno-web:has-played')
  } catch {
    return true
  }
}

export function createInitialState(): GameState {
  const isFirst = checkIsFirstGame()
  return {
    phase: 'setup',
    players: [],
    deck: [],
    discard: [],
    currentPlayerIndex: 0,
    direction: 1,
    currentColor: 'red',
    pendingWildChoice: null,
    pendingDrawnPlayChoice: null,
    unoRequiredPlayerId: null,
    unoCalledByPlayerId: null,
    winnerPlayerId: null,
    statusText: 'Start a new game.',
    settings: { ...defaultSettings, coachMode: isFirst, showTutorial: isFirst },
    toasts: [],
    showRules: false,
    showTutorial: false,
    tutorialStep: null,
    coachModeActive: isFirst,
    highlightedCardId: null,
    tooltipText: null,
    stats: {
      turnsPlayed: 0,
      cardsPlayed: 0,
      actionCardsPlayed: 0,
      wildCardsPlayed: 0,
      drawPenalties: 0,
      biggestDrawPenalty: 0,
    },
    isFirstGame: isFirst,
  }
}

function createPlayers(config: NewGameConfig): Player[] {
  const players: Player[] = []
  players.push({ id: uid('p'), name: config.humanName || 'You', type: 'human', hand: [] })
  for (let i = 0; i < config.aiCount; i++) {
    players.push({
      id: uid('p'),
      name: `CPU ${i + 1}`,
      type: 'ai',
      aiLevel: config.aiLevels[i] ?? 'easy',
      hand: [],
    })
  }
  return players
}

function deal(state: { deck: UnoCard[]; players: Player[] }, perPlayer: number) {
  for (let i = 0; i < perPlayer; i++) {
    for (const p of state.players) {
      const c = state.deck.pop()
      if (!c) return
      p.hand.push(c)
    }
  }
}

function drawStartingDiscard(deck: UnoCard[]): { first: UnoCard; currentColor: UnoNonWildColor } {
  // Officially, you flip until you get a non-wild; action behavior at start can vary.
  // For a stable single-page game: avoid wild as first discard; allow colored actions.
  while (true) {
    const c = deck.pop()
    if (!c) throw new Error('Deck empty during setup')
    if (c.color === 'wild') continue
    return { first: c, currentColor: c.color }
  }
}

export function startNewGame(config: NewGameConfig, settings?: Partial<SettingsState>, prevState?: GameState): GameState {
  const deck = createUnoDeck()
  const players = createPlayers(config)
  deal({ deck, players }, 7)

  const { first, currentColor } = drawStartingDiscard(deck)
  const discard = [first]

  const isFirst = prevState?.isFirstGame ?? checkIsFirstGame()
  const coachMode = settings?.coachMode ?? (prevState?.settings.coachMode ?? isFirst)
  
  // Mark that user has played
  try {
    localStorage.setItem('uno-web:has-played', 'true')
  } catch {}

  const s: GameState = {
    phase: 'playing',
    players,
    deck,
    discard,
    currentPlayerIndex: 0,
    direction: 1,
    currentColor,
    pendingWildChoice: null,
    pendingDrawnPlayChoice: null,
    unoRequiredPlayerId: null,
    unoCalledByPlayerId: null,
    winnerPlayerId: null,
    statusText: 'Your turn.',
    settings: { ...defaultSettings, ...(prevState?.settings ?? {}), ...(settings ?? {}), coachMode },
    toasts: [],
    showRules: false,
    showTutorial: false,
    tutorialStep: null,
    coachModeActive: coachMode,
    highlightedCardId: null,
    tooltipText: null,
    stats: {
      turnsPlayed: 0,
      cardsPlayed: 0,
      actionCardsPlayed: 0,
      wildCardsPlayed: 0,
      drawPenalties: 0,
      biggestDrawPenalty: 0,
    },
    isFirstGame: isFirst,
  }

  return s
}

export function chooseColorForWildFallback(hand: UnoCard[]): UnoNonWildColor {
  // If hand has no colored cards (all wild), pick random.
  const hasColored = hand.some((c) => c.color !== 'wild')
  return hasColored ? bestColorForHand(hand) : randomColor()
}

export function ensureCurrentColorNotWild(state: GameState) {
  const top = topDiscard(state.discard)
  if (top && top.color !== 'wild') state.currentColor = top.color
}

