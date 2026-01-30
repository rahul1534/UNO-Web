import { useGame } from '../state/GameContext'
import styles from './SettingsRow.module.css'

export function SettingsRow() {
  const { state, dispatch } = useGame()

  return (
    <div className={styles.row} aria-label="Settings">
      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={state.settings.darkMode}
          onChange={() => dispatch({ type: 'TOGGLE_SETTING', key: 'darkMode' })}
        />
        Dark mode
      </label>
      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={state.settings.colorBlindMode}
          onChange={() => dispatch({ type: 'TOGGLE_SETTING', key: 'colorBlindMode' })}
        />
        Color-blind mode
      </label>
      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={state.settings.reduceMotion}
          onChange={() => dispatch({ type: 'TOGGLE_SETTING', key: 'reduceMotion' })}
        />
        Reduce motion
      </label>
      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={state.settings.persistToLocalStorage}
          onChange={() => dispatch({ type: 'TOGGLE_SETTING', key: 'persistToLocalStorage' })}
        />
        Save game
      </label>
    </div>
  )
}

