import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import type { GameAction, GameState } from '../game/types'
import { gameReducer } from '../game/reducer'
import { createInitialState } from '../game/state'

type GameContextValue = {
  state: GameState
  dispatch: React.Dispatch<GameAction>
}

const GameContext = createContext<GameContextValue | null>(null)

const STORAGE_KEY = 'uno-web:state:v1'

function safeLoad(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as GameState
  } catch {
    return null
  }
}

export function GameProvider(props: { children: React.ReactNode }) {
  const loaded = typeof window !== 'undefined' ? safeLoad() : null
  const [state, dispatch] = useReducer(gameReducer, loaded ?? createInitialState())

  useEffect(() => {
    if (!state.settings.persistToLocalStorage) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore storage failures
    }
  }, [state])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = state.settings.darkMode ? 'dark' : 'light'
    root.dataset.colorBlind = state.settings.colorBlindMode ? 'on' : 'off'
    root.dataset.reduceMotion = state.settings.reduceMotion ? 'on' : 'off'
  }, [state.settings.darkMode, state.settings.colorBlindMode, state.settings.reduceMotion])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <GameContext.Provider value={value}>{props.children}</GameContext.Provider>
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used within GameProvider')
  return ctx
}

