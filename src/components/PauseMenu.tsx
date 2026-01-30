import { useGame } from '../state/GameContext'
import styles from './PauseMenu.module.css'

export function PauseMenu() {
  const { state, dispatch } = useGame()

  if (state.phase !== 'paused') return null

  return (
    <div className={styles.backdrop}>
      <div className={styles.menu}>
        <h2 className={styles.title}>Game Paused</h2>
        <div className={styles.buttons}>
          <button
            type="button"
            className={styles.button}
            onClick={() => dispatch({ type: 'RESUME_GAME' })}
          >
            Resume
          </button>
          <button
            type="button"
            className={styles.button}
            onClick={() => {
              dispatch({ type: 'SHOW_RULES' })
              dispatch({ type: 'RESUME_GAME' })
            }}
          >
            Rules
          </button>
          <button
            type="button"
            className={[styles.button, styles.danger].join(' ')}
            onClick={() => {
              if (confirm('Are you sure you want to restart? Your current game will be lost.')) {
                dispatch({ type: 'RESET_TO_SETUP' })
              }
            }}
          >
            Restart
          </button>
          <button
            type="button"
            className={[styles.button, styles.danger].join(' ')}
            onClick={() => {
              if (confirm('Are you sure you want to exit? Your current game will be lost.')) {
                dispatch({ type: 'RESET_TO_SETUP' })
              }
            }}
          >
            Exit
          </button>
        </div>
      </div>
    </div>
  )
}
