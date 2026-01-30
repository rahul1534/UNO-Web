import type { UnoNonWildColor } from '../game/types'
import styles from './ColorPickerModal.module.css'

const COLORS: Array<{ id: UnoNonWildColor; label: string }> = [
  { id: 'red', label: 'Red' },
  { id: 'yellow', label: 'Yellow' },
  { id: 'green', label: 'Green' },
  { id: 'blue', label: 'Blue' },
]

export function ColorPickerModal(props: {
  open: boolean
  onPick: (color: UnoNonWildColor) => void
}) {
  if (!props.open) return null

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-label="Choose a color">
      <div className={styles.modal}>
        <div className={styles.title}>Choose a color</div>
        <div className={styles.grid}>
          {COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={[styles.pick, styles[`c_${c.id}`]].join(' ')}
              onClick={() => props.onPick(c.id)}
              aria-label={`Choose ${c.label}`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className={styles.hint}>Wild cards require a color selection.</div>
      </div>
    </div>
  )
}

