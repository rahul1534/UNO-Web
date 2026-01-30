import { useEffect } from 'react'
import { useGame } from '../state/GameContext'
import styles from './ToastContainer.module.css'

export function ToastContainer() {
  const { state, dispatch } = useGame()

  useEffect(() => {
    const timers: number[] = []
    state.toasts.forEach((toast) => {
      const duration = toast.duration ?? 3000
      const timer = window.setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', id: toast.id })
      }, duration)
      timers.push(timer)
    })
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [state.toasts, dispatch])

  return (
    <div className={styles.container} aria-live="polite" aria-atomic="true">
      {state.toasts.map((toast) => (
        <div
          key={toast.id}
          className={[styles.toast, styles[`type_${toast.type}`]].join(' ')}
          role="alert"
        >
          <div className={styles.message}>{toast.message}</div>
          <button
            type="button"
            className={styles.close}
            onClick={() => dispatch({ type: 'REMOVE_TOAST', id: toast.id })}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
