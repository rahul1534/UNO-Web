export type UnoColor = 'red' | 'yellow' | 'green' | 'blue'
export type UnoNonWildColor = UnoColor
export type UnoCardColor = UnoNonWildColor | 'wild'

export type UnoAction = 'skip' | 'reverse' | 'draw2'
export type UnoWild = 'wild' | 'wild4'
export type UnoValue = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | UnoAction | UnoWild

export type AiLevel = 'easy' | 'medium' | 'hard'
export type PlayerType = 'human' | 'ai'

export type GamePhase = 'setup' | 'playing' | 'finished' | 'paused'

export interface UnoCard {
  id: string
  color: UnoCardColor
  value: UnoValue
}

export interface Player {
  id: string
  name: string
  type: PlayerType
  aiLevel?: AiLevel
  hand: UnoCard[]
}

export interface SettingsState {
  darkMode: boolean
  soundEnabled: boolean
  colorBlindMode: boolean
  persistToLocalStorage: boolean
  reduceMotion: boolean
  coachMode: boolean
  showTutorial: boolean
}

export interface ToastMessage {
  id: string
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
  duration?: number
}

export interface GameStats {
  turnsPlayed: number
  cardsPlayed: number
  actionCardsPlayed: number
  wildCardsPlayed: number
  drawPenalties: number
  biggestDrawPenalty: number
}

export interface PendingWildChoice {
  playerId: string
  cardId: string
  kind: 'wild' | 'wild4'
}

export interface PendingDrawnPlayChoice {
  playerId: string
  cardId: string
}

export interface GameState {
  phase: GamePhase
  players: Player[]

  deck: UnoCard[]
  discard: UnoCard[] // top is last

  currentPlayerIndex: number
  direction: 1 | -1
  currentColor: UnoNonWildColor

  pendingWildChoice: PendingWildChoice | null
  pendingDrawnPlayChoice: PendingDrawnPlayChoice | null

  unoRequiredPlayerId: string | null // player ended turn with 1 card
  unoCalledByPlayerId: string | null // who clicked UNO for current obligation

  winnerPlayerId: string | null
  statusText: string

  settings: SettingsState
  
  // UX enhancements
  toasts: ToastMessage[]
  showRules: boolean
  showTutorial: boolean
  tutorialStep: number | null
  coachModeActive: boolean
  highlightedCardId: string | null
  tooltipText: string | null
  stats: GameStats
  isFirstGame: boolean
}

export type NewGameConfig = {
  humanName: string
  aiCount: 1 | 2 | 3
  aiLevels: AiLevel[] // length === aiCount
}

export type GameAction =
  | { type: 'NEW_GAME'; config: NewGameConfig }
  | { type: 'PLAY_CARD'; cardId: string; chosenColor?: UnoNonWildColor }
  | { type: 'DRAW_ONE' }
  | { type: 'PLAY_DRAWN_CARD' }
  | { type: 'KEEP_DRAWN_CARD' }
  | { type: 'CHOOSE_WILD_COLOR'; color: UnoNonWildColor }
  | { type: 'CALL_UNO' }
  | { type: 'TICK_AI' }
  | { type: 'RESET_TO_SETUP' }
  | { type: 'TOGGLE_SETTING'; key: keyof SettingsState }
  | { type: 'SHOW_RULES' }
  | { type: 'HIDE_RULES' }
  | { type: 'START_TUTORIAL' }
  | { type: 'NEXT_TUTORIAL_STEP' }
  | { type: 'SKIP_TUTORIAL' }
  | { type: 'PAUSE_GAME' }
  | { type: 'RESUME_GAME' }
  | { type: 'ADD_TOAST'; toast: ToastMessage }
  | { type: 'REMOVE_TOAST'; id: string }
  | { type: 'SET_HIGHLIGHTED_CARD'; cardId: string | null }
  | { type: 'SET_TOOLTIP'; text: string | null }
  | { type: 'UPDATE_STATS'; stats: Partial<GameStats> }

