import type { UnoCard, UnoNonWildColor } from '../game/types'
import { cardLabel } from '../game/rules'
import styles from './CardView.module.css'

export function CardView(props: {
  card: UnoCard
  playable?: boolean
  selected?: boolean
  disabled?: boolean
  invalid?: boolean
  onClick?: () => void
  ariaLabel?: string
  forcedColor?: UnoNonWildColor
}) {
  const { card } = props
  const visualColor: string =
    card.color === 'wild' ? (props.forcedColor ?? 'wild') : card.color

  return (
    <button
      type="button"
      className={[
        styles.card,
        styles[`c_${visualColor}`],
        props.playable ? styles.playable : '',
        props.selected ? styles.selected : '',
        props.invalid ? styles.invalid : '',
      ].join(' ')}
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={props.ariaLabel ?? `Card ${visualColor} ${String(card.value)}`}
    >
      <div className={styles.inner}>
        <div className={styles.corner}>{cardLabel(card)}</div>
        <div className={styles.center}>{cardLabel(card)}</div>
        <div className={styles.corner}>{cardLabel(card)}</div>
      </div>
    </button>
  )
}

