import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource/bakbak-one/400.css'
import '@fontsource/bakbak-one/devanagari-400.css'
import '@fontsource/space-grotesk/400.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/700.css'
import './index.css'
import App from './App'
import { AppProvider } from './state/AppProvider'
import { ToastProvider } from './lib/toast'
import { registerSW } from 'virtual:pwa-register'
import { installZoomGuard } from './lib/zoom'
import { initStorage, requestPersist } from './lib/storage'
import { loadFolder } from './lib/fs'

registerSW({ immediate: true })
installZoomGuard()

// All app data now lives in IndexedDB (localStorage is migrated automatically).
// Hydrate before the first render so React state starts with the real values.
initStorage()
  .catch(() => undefined)
  .then(() => {
    requestPersist()
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <React.StrictMode>
        <ToastProvider>
          <AppProvider>
            <App />
          </AppProvider>
        </ToastProvider>
      </React.StrictMode>,
    )
    // reconnect the backup folder she chose earlier (permission re-check)
    void loadFolder().catch(() => undefined)
  })
