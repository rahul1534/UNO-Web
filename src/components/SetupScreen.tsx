import { useMemo, useState } from 'react'
import type { AiLevel, NewGameConfig } from '../game/types'
import { useGame } from '../state/GameContext'
import styles from './SetupScreen.module.css'

function levelLabel(l: AiLevel) {
  if (l === 'easy') return 'Easy'
  if (l === 'medium') return 'Medium'
  return 'Hard'
}

export function SetupScreen(props: { onStart: (config: NewGameConfig) => void }) {
  const { dispatch } = useGame()
  const [name, setName] = useState('You')
  const [aiCount, setAiCount] = useState<1 | 2 | 3>(2)
  const [levels, setLevels] = useState<AiLevel[]>(['easy', 'easy', 'easy'])

  const aiLevels = useMemo(() => levels.slice(0, aiCount), [levels, aiCount])

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <h1 className={styles.title}>UNO Web</h1>
        <p className={styles.subtitle}>Play against 1–3 AI opponents in your browser.</p>
        
        <div className={styles.helpRow}>
          <button
            type="button"
            className={styles.helpBtn}
            onClick={() => dispatch({ type: 'SHOW_RULES' })}
          >
            📖 How to Play UNO
          </button>
        </div>

        <div className={styles.form}>
          <label className={styles.label}>
            Name
            <input
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              aria-label="Player name"
            />
          </label>

          <label className={styles.label}>
            AI players
            <select
              className={styles.input}
              value={aiCount}
              onChange={(e) => setAiCount(Number(e.target.value) as 1 | 2 | 3)}
              aria-label="Number of AI players"
            >
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
            </select>
          </label>

          <div className={styles.levels} aria-label="AI difficulty levels">
            {aiLevels.map((lvl, idx) => (
              <label className={styles.label} key={idx}>
                CPU {idx + 1} difficulty
                <select
                  className={styles.input}
                  value={lvl}
                  onChange={(e) => {
                    const next = levels.slice()
                    next[idx] = e.target.value as AiLevel
                    setLevels(next)
                  }}
                >
                  {(['easy', 'medium', 'hard'] as const).map((l) => (
                    <option key={l} value={l}>
                      {levelLabel(l)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <button
            className={styles.start}
            type="button"
            onClick={() =>
              props.onStart({
                humanName: name.trim() || 'You',
                aiCount,
                aiLevels,
              })
            }
          >
            Start game
          </button>
        </div>
      </div>
    </div>
  )
}

