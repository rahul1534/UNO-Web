import { useGame } from '../state/GameContext'
import styles from './PostGameSummary.module.css'

function getTip(stats: { actionCardsPlayed: number; wildCardsPlayed: number; drawPenalties: number }): string {
  if (stats.drawPenalties > 0) {
    return 'Tip: Remember to call UNO when you have 1 card left!'
  }
  if (stats.wildCardsPlayed === 0) {
    return 'Tip: Try saving Wild cards for late game when you need to change colors.'
  }
  if (stats.actionCardsPlayed < 3) {
    return 'Tip: Action cards (Skip, Reverse, Draw Two) can help you control the game.'
  }
  return 'Great game! Keep practicing to improve your strategy.'
}

export function PostGameSummary() {
  const { state, dispatch } = useGame()

  if (state.phase !== 'finished' || !state.winnerPlayerId) return null

  const winner = state.players.find((p) => p.id === state.winnerPlayerId)
  const isHumanWinner = winner?.type === 'human'
  const tip = getTip(state.stats)

  return (
    <div className={styles.backdrop}>
      <div className={styles.summary}>
        <div className={styles.header}>
          <h2 className={styles.title}>{isHumanWinner ? '🎉 You Win!' : 'Game Over'}</h2>
          <div className={styles.winner}>{winner?.name} wins!</div>
        </div>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <div className={styles.statValue}>{state.stats.turnsPlayed}</div>
            <div className={styles.statLabel}>Turns</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statValue}>{state.stats.cardsPlayed}</div>
            <div className={styles.statLabel}>Cards Played</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statValue}>{state.stats.actionCardsPlayed}</div>
            <div className={styles.statLabel}>Action Cards</div>
          </div>
          {state.stats.drawPenalties > 0 && (
            <div className={styles.stat}>
              <div className={styles.statValue}>{state.stats.drawPenalties}</div>
              <div className={styles.statLabel}>UNO Penalties</div>
            </div>
          )}
        </div>

        {state.stats.biggestDrawPenalty > 0 && (
          <div className={styles.moment}>
            <strong>Biggest Draw Penalty:</strong> {state.stats.biggestDrawPenalty} cards
          </div>
        )}

        <div className={styles.tip}>{tip}</div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.button}
            onClick={() => {
              const config = {
                humanName: state.players.find((p) => p.type === 'human')?.name ?? 'You',
                aiCount: state.players.filter((p) => p.type === 'ai').length as 1 | 2 | 3,
                aiLevels: state.players
                  .filter((p) => p.type === 'ai')
                  .map((p) => p.aiLevel ?? 'easy') as ('easy' | 'medium' | 'hard')[],
              }
              dispatch({ type: 'NEW_GAME', config })
            }}
          >
            Rematch
          </button>
          <button
            type="button"
            className={[styles.button, styles.secondary].join(' ')}
            onClick={() => dispatch({ type: 'RESET_TO_SETUP' })}
          >
            New Game
          </button>
        </div>
      </div>
    </div>
  )
}
