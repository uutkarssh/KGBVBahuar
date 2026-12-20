import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferredPrompt: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e as BeforeInstallPromptEvent
    listeners.forEach((fn) => fn())
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    listeners.forEach((fn) => fn())
  })
}

/** Returns true when the browser fired beforeinstallprompt (Chrome/Android/Edge). */
export function useInstallPrompt() {
  const [available, setAvailable] = useState(!!deferredPrompt)
  useEffect(() => {
    const fn = () => setAvailable(!!deferredPrompt)
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  }, [])

  const promptInstall = async (): Promise<boolean> => {
    if (!deferredPrompt) return false
    await deferredPrompt.prompt()
    await deferredPrompt.userChoice.catch(() => undefined)
    deferredPrompt = null
    setAvailable(false)
    return true
  }

  return { available, promptInstall }
}

/** Online / offline status. */
export function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])
  return online
}

/** True once the service worker has taken control (app is cached for offline use). */
export function useOfflineReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    const check = () => {
      navigator.serviceWorker.getRegistration().then((r) => {
        if (r && (r.active || navigator.serviceWorker.controller)) setReady(true)
      })
    }
    check()
    navigator.serviceWorker.ready.then(() => setReady(true)).catch(() => undefined)
    const timer = window.setTimeout(check, 1500)
    return () => window.clearTimeout(timer)
  }, [])
  return ready
}
