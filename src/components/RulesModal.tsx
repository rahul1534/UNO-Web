import { useGame } from '../state/GameContext'
import { CardView } from './CardView'
import styles from './RulesModal.module.css'

const exampleCards = {
  number: { id: 'ex1', color: 'red' as const, value: 5 as const },
  skip: { id: 'ex2', color: 'yellow' as const, value: 'skip' as const },
  reverse: { id: 'ex3', color: 'green' as const, value: 'reverse' as const },
  draw2: { id: 'ex4', color: 'blue' as const, value: 'draw2' as const },
  wild: { id: 'ex5', color: 'wild' as const, value: 'wild' as const },
  wild4: { id: 'ex6', color: 'wild' as const, value: 'wild4' as const },
}

export function RulesModal() {
  const { state, dispatch } = useGame()

  if (!state.showRules) return null

  return (
    <div className={styles.backdrop} onClick={() => dispatch({ type: 'HIDE_RULES' })}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>How to Play UNO</h2>
          <button
            type="button"
            className={styles.close}
            onClick={() => dispatch({ type: 'HIDE_RULES' })}
            aria-label="Close rules"
          >
            ×
          </button>
        </div>

        <div className={styles.content}>
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Objective</h3>
            <p>Be the first player to get rid of all your cards. When you have 1 card left, you must call "UNO"!</p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Card Types</h3>
            <div className={styles.cardGrid}>
              <div className={styles.cardExample}>
                <CardView card={exampleCards.number} disabled />
                <div className={styles.cardLabel}>Number cards (0-9)</div>
              </div>
              <div className={styles.cardExample}>
                <CardView card={exampleCards.skip} disabled />
                <div className={styles.cardLabel}>Skip</div>
              </div>
              <div className={styles.cardExample}>
                <CardView card={exampleCards.reverse} disabled />
                <div className={styles.cardLabel}>Reverse</div>
              </div>
              <div className={styles.cardExample}>
                <CardView card={exampleCards.draw2} disabled />
                <div className={styles.cardLabel}>Draw Two</div>
              </div>
              <div className={styles.cardExample}>
                <CardView card={exampleCards.wild} disabled />
                <div className={styles.cardLabel}>Wild</div>
              </div>
              <div className={styles.cardExample}>
                <CardView card={exampleCards.wild4} disabled />
                <div className={styles.cardLabel}>Wild Draw Four</div>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Turn Flow</h3>
            <ol className={styles.list}>
              <li>Match the top card by <strong>color</strong> or <strong>value/symbol</strong></li>
              <li>If you can't match, draw one card from the deck</li>
              <li>If the drawn card is playable, you can play it or keep it</li>
              <li>If you can't play, your turn ends</li>
            </ol>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Action Cards</h3>
            <ul className={styles.list}>
              <li><strong>Skip:</strong> Next player loses their turn</li>
              <li><strong>Reverse:</strong> Changes play direction (clockwise ↔ counterclockwise)</li>
              <li><strong>Draw Two:</strong> Next player draws 2 cards and is skipped</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Wild Cards</h3>
            <ul className={styles.list}>
              <li><strong>Wild:</strong> Choose any color for the next player to match</li>
              <li><strong>Wild Draw Four:</strong> Choose a color, next player draws 4 cards and is skipped</li>
              <li><strong>Important:</strong> Wild Draw Four can only be played if you have <strong>no card matching the current color</strong></li>
            </ul>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>UNO Rule</h3>
            <p>When you have <strong>1 card left</strong>, you must press the <strong>UNO</strong> button before the next player acts.</p>
            <p className={styles.warning}>If you forget, you'll draw 2 penalty cards!</p>
          </section>

          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Winning</h3>
            <p>The first player to reach <strong>0 cards</strong> wins the game!</p>
          </section>
        </div>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.button}
            onClick={() => dispatch({ type: 'HIDE_RULES' })}
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  )
}
