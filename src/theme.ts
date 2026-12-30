export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

/* Color of the browser bar on phones, matched to the top of each sky. */
const BROWSER_BAR: Record<Theme, string> = { light: '#2a599d', dark: '#1b2640' }

/** The theme chosen last time; light until the owner picks one. */
export function getSavedTheme(): Theme {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    // Storage can be blocked, for example in private browsing.
    return 'light'
  }
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // The theme still changes, it just won't be remembered.
  }
}

/** Switches the styles: rules for the dark theme start with `[data-theme='dark']`. */
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BROWSER_BAR[theme])
}
