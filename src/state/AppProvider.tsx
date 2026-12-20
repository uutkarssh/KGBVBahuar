import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Unit } from '../data/items'
import { DEFAULT_SETTINGS, makeDefaultDraft } from '../types'
import type { Draft, HistoryEntry, Lang, Settings, ThemeMode } from '../types'
import { translate } from '../i18n'
import { useToast } from '../lib/toast'
import { K, boot, idbSet, idbDel, deleteAllPdfBlobs, pdfKey } from '../lib/storage'
import type { AppContextValue } from './AppContextValue'

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

const Ctx = createContext<AppContextValue | null>(null)

/**
 * Global app state. Everything is persisted to IndexedDB on every change
 * (and again on visibilitychange / pagehide), so the History survives
 * browser restarts and offline use. Initial values come from `boot`,
 * hydrated once before the first render (see main.tsx / lib/storage.ts).
 */
export function AppProvider({ children }: { children: ReactNode }) {
  const toast = useToast()

  const [lang, setLangState] = useState<Lang>(() => (boot.lang === 'en' ? 'en' : 'hi'))
  const [theme, setThemeState] = useState<ThemeMode>(() =>
    boot.theme === 'dark' || boot.theme === 'light' || boot.theme === 'system' ? boot.theme : 'system',
  )
  const [settings, setSettingsState] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...((boot.settings as Partial<Settings> | null) ?? {}),
  }))
  const [draft, setDraft] = useState<Draft>(() => (boot.draft as Draft | null) ?? makeDefaultDraft(DEFAULT_SETTINGS))
  const [history, setHistory] = useState<HistoryEntry[]>(() =>
    Array.isArray(boot.history) ? (boot.history as HistoryEntry[]) : [],
  )
  const [lastPdfTs, setLastPdfTsState] = useState<number | null>(() => boot.lastPdf)
  const [lastBackup, setLastBackupState] = useState<number | null>(() => boot.lastBackup)
  const [searchSeed, setSearchSeed] = useState('')
  const [systemDark, setSystemDark] = useState<boolean>(
    () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches,
  )

  const isDark = theme === 'system' ? systemDark : theme === 'dark'

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => translate(lang, key, params),
    [lang],
  )

  // write-through persistence to IndexedDB on every change
  const persist = useCallback(
    (key: string, value: unknown) => {
      idbSet(key, value).catch(() => toast.push(t('toast_save_fail'), 'danger'))
    },
    [toast, t],
  )

  useEffect(() => {
    document.documentElement.lang = lang
    persist(K.lang, lang)
  }, [lang, persist])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    persist(K.theme, theme)
  }, [theme, isDark, persist])

  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const fn = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  useEffect(() => persist(K.settings, settings), [settings, persist])
  useEffect(() => persist(K.draft, draft), [draft, persist])
  useEffect(() => persist(K.history, history), [history, persist])
  useEffect(() => persist(K.lastPdf, lastPdfTs), [lastPdfTs, persist])
  useEffect(() => persist(K.lastBackup, lastBackup), [lastBackup, persist])

  // safety net: flush everything again when the app goes to the background
  // or the page is closed (e.g. if a write was still in flight)
  const stateRef = useRef({ lang, theme, settings, draft, history, lastPdfTs, lastBackup })
  useEffect(() => {
    stateRef.current = { lang, theme, settings, draft, history, lastPdfTs, lastBackup }
  })

  useEffect(() => {
    const flush = () => {
      const s = stateRef.current
      void idbSet(K.lang, s.lang).catch(() => undefined)
      void idbSet(K.theme, s.theme).catch(() => undefined)
      void idbSet(K.settings, s.settings).catch(() => undefined)
      void idbSet(K.draft, s.draft).catch(() => undefined)
      void idbSet(K.history, s.history).catch(() => undefined)
      void idbSet(K.lastPdf, s.lastPdfTs).catch(() => undefined)
      void idbSet(K.lastBackup, s.lastBackup).catch(() => undefined)
    }
    const onVis = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    window.addEventListener('visibilitychange', onVis)
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pagehide', flush)
    }
  }, [])

  const setLang = useCallback((l: Lang) => setLangState(l), [])
  const setTheme = useCallback((m: ThemeMode) => setThemeState(m), [])
  const setSettings = useCallback((patch: Partial<Settings>) => {
    setSettingsState((s) => ({ ...s, ...patch }))
  }, [])
  const updateDraft = useCallback((patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch, updatedAt: Date.now() }))
  }, [])
  const replaceDraft = useCallback((d: Draft) => {
    setDraft({ ...d, updatedAt: Date.now() })
  }, [])
  const toggleItem = useCallback((serial: number, checked: boolean) => {
    setDraft((d) => {
      const prev = d.items[serial] ?? { checked: false, qty: '' }
      return { ...d, items: { ...d.items, [serial]: { ...prev, checked } }, updatedAt: Date.now() }
    })
  }, [])
  const setItemQty = useCallback((serial: number, qty: string) => {
    setDraft((d) => {
      const prev = d.items[serial] ?? { checked: false, qty: '' }
      return { ...d, items: { ...d.items, [serial]: { ...prev, qty: qty.slice(0, 10) } }, updatedAt: Date.now() }
    })
  }, [])
  const setMany = useCallback((serials: number[], checked: boolean) => {
    setDraft((d) => {
      const items = { ...d.items }
      for (const s of serials) {
        const prev = items[s] ?? { checked: false, qty: '' }
        items[s] = checked ? { ...prev, checked: true } : { checked: false, qty: prev.qty }
      }
      return { ...d, items, updatedAt: Date.now() }
    })
  }, [])
  const addCustom = useCallback((name: string, unit: Unit) => {
    setDraft((d) => {
      if (d.custom.length >= 10) return d
      return {
        ...d,
        custom: [...d.custom, { name: name.slice(0, 60), unit, checked: true, qty: '' }],
        updatedAt: Date.now(),
      }
    })
  }, [])
  const removeCustom = useCallback((index: number) => {
    setDraft((d) => ({ ...d, custom: d.custom.filter((_, i) => i !== index), updatedAt: Date.now() }))
  }, [])
  const toggleCustom = useCallback((index: number, checked: boolean) => {
    setDraft((d) => {
      const custom = d.custom.map((c, i) => (i === index ? { ...c, checked } : c))
      return { ...d, custom, updatedAt: Date.now() }
    })
  }, [])
  const setCustomQty = useCallback((index: number, qty: string) => {
    setDraft((d) => {
      const custom = d.custom.map((c, i) => (i === index ? { ...c, qty: qty.slice(0, 10) } : c))
      return { ...d, custom, updatedAt: Date.now() }
    })
  }, [])

  const saveHistory = useCallback(
    (pdfBlob?: Blob): HistoryEntry => {
      const entry: HistoryEntry = { ...draft, id: uid(), savedAt: Date.now(), pdfSize: pdfBlob?.size ?? 0 }
      setHistory((h) => [entry, ...h].slice(0, 60))
      if (pdfBlob) {
        idbSet(pdfKey(entry.id), pdfBlob).catch(() => toast.push(t('toast_save_fail'), 'danger'))
      }
      return entry
    },
    [draft, toast, t],
  )
  const deleteHistory = useCallback((id: string) => {
    setHistory((h) => h.filter((e) => e.id !== id))
    void idbDel(pdfKey(id)).catch(() => undefined)
  }, [])
  const historyEntry = useCallback(
    (id: string | null): HistoryEntry | null => (id ? history.find((e) => e.id === id) ?? null : null),
    [history],
  )
  const pushSearch = useCallback((q: string) => setSearchSeed(q), [])
  const clearSearchSeed = useCallback(() => setSearchSeed(''), [])
  const setLastPdf = useCallback((ts: number) => setLastPdfTsState(ts), [])
  const setLastBackup = useCallback((ts: number) => setLastBackupState(ts), [])
  const exportData = useCallback(
    () =>
      JSON.stringify(
        { app: 'KGBV-MaangPatra', version: 1, exportedAt: new Date().toISOString(), settings, draft, history },
        null,
        2,
      ),
    [settings, draft, history],
  )
  const importData = useCallback((json: string) => {
    try {
      const obj = JSON.parse(json)
      if (obj && obj.app === 'KGBV-MaangPatra' && obj.settings && obj.draft && Array.isArray(obj.history)) {
        setSettingsState({ ...DEFAULT_SETTINGS, ...obj.settings })
        setDraft(obj.draft)
        setHistory(obj.history)
        return true
      }
      return false
    } catch {
      return false
    }
  }, [])
  const resetAll = useCallback(() => {
    setSettingsState({ ...DEFAULT_SETTINGS })
    setDraft(makeDefaultDraft(DEFAULT_SETTINGS))
    setHistory([])
    setLangState('hi')
    setThemeState('system')
    setLastPdfTsState(null)
    setLastBackupState(null)
    void deleteAllPdfBlobs()
  }, [])

  const value = useMemo<AppContextValue>(
    () => ({
      lang, setLang, t, theme, setTheme, isDark, settings, setSettings, draft, updateDraft, replaceDraft,
      toggleItem, setItemQty, setMany, addCustom, removeCustom, toggleCustom, setCustomQty, history,
      saveHistory, deleteHistory, historyEntry, lastPdfTs, setLastPdf, lastBackup, setLastBackup,
      searchSeed, pushSearch, clearSearchSeed, exportData, importData, resetAll,
    }),
    [
      lang, setLang, t, theme, setTheme, isDark, settings, setSettings, draft, updateDraft, replaceDraft,
      toggleItem, setItemQty, setMany, addCustom, removeCustom, toggleCustom, setCustomQty, history,
      saveHistory, deleteHistory, historyEntry, lastPdfTs, setLastPdf, lastBackup, setLastBackup,
      searchSeed, pushSearch, clearSearchSeed, exportData, importData, resetAll,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp(): AppContextValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp must be used inside AppProvider')
  return v
}
