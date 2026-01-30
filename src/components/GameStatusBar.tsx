import styles from './GameStatusBar.module.css'

export function GameStatusBar(props: {
  status: string
  direction: 1 | -1
  currentColor: string
  onCallUno?: () => void
  canCallUno?: boolean
  onPause?: () => void
  onShowRules?: () => void
  canPause?: boolean
}) {
  return (
    <div className={styles.bar} role="status" aria-live="polite">
      <div className={styles.left}>
        <div className={styles.pill}>
          Color: <span className={[styles.dot, styles[`c_${props.currentColor}`]].join(' ')} />
          <span className={styles.colorLabel}>{props.currentColor}</span>
        </div>
        <div className={styles.pill} aria-label="Play direction">
          Direction: <span className={styles.dir}>{props.direction === 1 ? '↻' : '↺'}</span>
        </div>
      </div>

      <div className={styles.center}>{props.status}</div>

      <div className={styles.right}>
        {props.onShowRules && (
          <button
            type="button"
            className={styles.iconBtn}
            onClick={props.onShowRules}
            aria-label="Show rules"
            title="Rules (R)"
          >
            ?
          </button>
        )}
        {props.onPause && props.canPause && (
          <button
            type="button"
            className={styles.iconBtn}
            onClick={props.onPause}
            aria-label="Pause game"
            title="Pause (Esc)"
          >
            ⏸
          </button>
        )}
        <button
          type="button"
          className={[styles.uno, props.canCallUno ? styles.unoUrgent : ''].join(' ')}
          onClick={props.onCallUno}
          disabled={!props.canCallUno}
          aria-label="Call UNO"
          title="Call UNO (U)"
        >
          UNO
        </button>
      </div>
    </div>
  )
}

