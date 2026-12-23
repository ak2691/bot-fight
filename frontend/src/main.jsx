import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './pages/designRefresh.css'
import './accessibility/accessibility.css'
import { applyAccessibilityPreferences, readAccessibilityPreferences } from './accessibility/preferences.js'
import App from './App.jsx'
import botDesignUrl from './assets/arena/abilities/bot/bot-design.png'

applyAccessibilityPreferences(readAccessibilityPreferences())

const faviconLink = document.createElement('link')
faviconLink.rel = 'icon'
faviconLink.type = 'image/png'
faviconLink.href = botDesignUrl
document.head.appendChild(faviconLink)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
