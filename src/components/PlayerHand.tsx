import type { UnoCard } from '../game/types'
import styles from './PlayerHand.module.css'
import { CardView } from './CardView'

export function PlayerHand(props: {
  title: string
  cards: UnoCard[]
  playableCardIds?: Set<string>
  isCurrentTurn?: boolean
  onPlayCard?: (cardId: string) => void
  disabled?: boolean
  highlightedCardId?: string | null
  invalidCardId?: string | null
}) {
  const playable = props.playableCardIds ?? new Set<string>()

  return (
    <section className={styles.wrap} aria-label={`${props.title} hand`}>
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <div className={styles.title}>{props.title}</div>
          <div className={styles.count}>{props.cards.length} cards</div>
        </div>
        <div className={styles.turn}>{props.isCurrentTurn ? 'Your turn' : ''}</div>
      </header>

      <div className={styles.hand} role="list">
        {props.cards.map((c) => (
          <div key={c.id} role="listitem" className={styles.cardSlot}>
            <CardView
              card={c}
              playable={playable.has(c.id)}
              selected={props.highlightedCardId === c.id}
              invalid={props.invalidCardId === c.id}
              disabled={props.disabled || !props.isCurrentTurn || !playable.has(c.id)}
              onClick={() => props.onPlayCard?.(c.id)}
            />
          </div>
        ))}
      </div>
    </section>
  )
}

