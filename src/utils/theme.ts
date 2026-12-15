export type ThemeMode = 'light' | 'system' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

export function changePageTheme(theme: string) {
  document.documentElement.setAttribute('data-theme', theme)
}

export function getSystemTheme(): ResolvedTheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const themeKey = 'gyoza-theme'

export function getLocalTheme(): ThemeMode {
  const local = localStorage.getItem(themeKey)
  if (local === 'dark' || local === 'light') {
    return local
  } else {
    setLocalTheme('system')
    return 'system'
  }
}

export function setLocalTheme(theme: string) {
  localStorage.setItem(themeKey, theme)
}

export function resolveTheme(theme: string): ResolvedTheme {
  return theme === 'system' ? getSystemTheme() : theme === 'dark' ? 'dark' : 'light'
}

/* ── View Transition 主题圆形揭示 ───────────────────────────── */

interface ViewTransitionLike {
  finished: Promise<void>
  skipTransition: () => void
}

interface DocumentWithVT extends Document {
  startViewTransition?: (callback: () => void | Promise<void>) => ViewTransitionLike
}

let revealSeq = 0
let activeReveal = 0
let activeTransition: ViewTransitionLike | null = null

/** 同一时刻只允许一个揭示流程持有 DOM 写入权 */
export function isThemeRevealActive(): boolean {
  return activeReveal !== 0 && activeReveal === revealSeq
}

/**
 * 以 `origin` 为圆心做圆形揭示，在 View Transition 回调里同步写入新主题。
 * 无 View Transition 或用户偏好减少动效时直接切换。
 */
export function applyThemeWithReveal(
  mode: string,
  origin?: { x: number; y: number },
): void {
  const target = resolveTheme(mode)
  const root = document.documentElement
  const current = root.getAttribute('data-theme')
  const doc = document as DocumentWithVT
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (
    current === target ||
    !doc.startViewTransition ||
    reduced ||
    !origin ||
    typeof origin.x !== 'number' ||
    typeof origin.y !== 'number'
  ) {
    changePageTheme(target)
    return
  }

  const x = origin.x
  const y = origin.y
  const w = window.innerWidth
  const h = window.innerHeight
  const radius = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y)))

  root.style.setProperty('--theme-reveal-x', `${x}px`)
  root.style.setProperty('--theme-reveal-y', `${y}px`)
  root.style.setProperty('--theme-reveal-r', `${radius}px`)
  root.classList.add('theme-reveal')

  activeTransition?.skipTransition()
  const seq = ++revealSeq
  activeReveal = seq
  const transition = doc.startViewTransition(() => {
    changePageTheme(target)
  })
  activeTransition = transition

  transition.finished
    .catch(() => {})
    .finally(() => {
      if (activeReveal === seq) {
        activeReveal = 0
        activeTransition = null
        root.classList.remove('theme-reveal')
        root.style.removeProperty('--theme-reveal-x')
        root.style.removeProperty('--theme-reveal-y')
        root.style.removeProperty('--theme-reveal-r')
      }
    })
}
