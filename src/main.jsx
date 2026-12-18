import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import App from './App.jsx'
import { applyPreferredLocale } from './i18n/detect'
import { localeFromPath } from './i18n/routes'
import { LOCALES } from './i18n/locales'
import { loadNamespace } from './i18n'

// Antes de montar: endereço no idioma escolhido (ou no do navegador) e as
// traduções da moldura do site já baixadas, para nada aparecer em outro idioma.
applyPreferredLocale()
const locale = localeFromPath(window.location.pathname)
document.documentElement.lang = LOCALES[locale].tag

loadNamespace(locale, 'common').finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
      <Analytics />
    </StrictMode>,
  )
})
