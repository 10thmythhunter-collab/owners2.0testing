import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/dark.css'
import './styles/enter.css'
import App from './App.tsx'
import { applyTheme, getSavedTheme } from './theme'

// Before the first render, so a dark app doesn't flash light.
applyTheme(getSavedTheme())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
