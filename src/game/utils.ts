export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

export function randomInt(maxExclusive: number) {
  return Math.floor(Math.random() * maxExclusive)
}

export function shuffleInPlace<T>(arr: T[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

let _idCounter = 0
export function uid(prefix = 'id') {
  _idCounter += 1
  return `${prefix}_${Date.now().toString(36)}_${_idCounter}`
}

