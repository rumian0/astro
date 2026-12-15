import { themeAtom } from '@/store/theme'
import { applyThemeWithReveal, type ThemeMode } from '@/utils/theme'
import { useAtom } from 'jotai'
import type { MouseEvent } from 'react'

const OPTIONS: Array<{ value: ThemeMode; icon: string; label: string }> = [
  { value: 'light', icon: 'icon-sun', label: 'Switch to light theme' },
  { value: 'system', icon: 'icon-computer', label: 'Switch to system theme' },
  { value: 'dark', icon: 'icon-moon', label: 'Switch to dark theme' },
]

const LEFT: Record<ThemeMode, number> = { light: 4, system: 36, dark: 68 }

export function ThemeSwitch() {
  const [theme, setTheme] = useAtom(themeAtom)

  function handleSelect(next: ThemeMode, event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    applyThemeWithReveal(next, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    })
    setTheme(next)
  }

  return (
    <div className="relative inline-block">
      <div
        className="absolute -z-1 top-1 size-[32px] rounded-full bg-primary transition-transform shadow"
        style={{
          transform: `translateX(${LEFT[theme]}px)`,
        }}
      ></div>
      <div
        className="p-[3px] flex rounded-full border border-primary"
        role="radiogroup"
        aria-label="Theme"
      >
        {OPTIONS.map(({ value, icon, label }) => (
          <button
            key={value}
            className="size-[32px] flex items-center justify-center"
            type="button"
            role="radio"
            aria-checked={theme === value}
            aria-label={label}
            onClick={(event) => handleSelect(value, event)}
          >
            <i className={`iconfont ${icon}`}></i>
          </button>
        ))}
      </div>
    </div>
  )
}
