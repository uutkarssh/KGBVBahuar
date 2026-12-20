import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Unit } from '../data/items'
import { DEFAULT_SETTINGS, makeDefaultDraft } from '../types'
import type { Draft, HistoryEntry, Lang, Settings, ThemeMode } from '../types'
import { translate } from '../i18n'
import type { AppContextValue } from './AppContextValue'

const K_LANG = 'kgbv.lang'
const K_THEME = 'kgbv.theme'
const K_SETTINGS = 'kgbv.settings'
const K_DRAFT = 'kgbv.draft'
const K_HISTORY = 'kgbv.history'

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full — ignore */
  }
}

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

const Ctx = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const v = localStorage.getItem(K_LANG)
    return v === 'en' ? 'en' : 'hi'
  })
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const v = localStorage.getItem(K_THEME)
    return v === 'dark' || v === 'light' || v === 'system' ? v : 'system'
  })
  const [settings, setSettingsState] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readJSON(K_SETTINGS, {} as Partial<Settings>),
  }))
  const [draft, setDraft] = useState<Draft>(() => readJSON(K_DRAFT, makeDefaultDraft(DEFAULT_SETTINGS)))
  const [history, setHistory] = useState<HistoryEntry[]>(() => readJSON(K_HISTORY, [] as HistoryEntry[]))
  const [searchSeed, setSearchSeed] = useState('')
  const [systemDark, setSystemDark] = useState<boolean>(
    () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches,
  )

  const isDark = theme === 'system' ? systemDark : theme === 'dark'

  useEffect(() => {
    localStorage.setItem(K_LANG, lang)
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    localStorage.setItem(K_THEME, theme)
    document.documentElement.classList.toggle('dark', isDark)
  }, [theme, isDark])

  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const fn = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])

  useEffect(() => writeJSON(K_SETTINGS, settings), [settings])
  useEffect(() => writeJSON(K_DRAFT, draft), [draft])
  useEffect(() => writeJSON(K_HISTORY, history), [history])

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => translate(lang, key, params),
    [lang],
  )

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
  const saveHistory = useCallback((): HistoryEntry => {
    const entry: HistoryEntry = { ...draft, id: uid(), savedAt: Date.now() }
    setHistory((h) => [entry, ...h].slice(0, 60))
    return entry
  }, [draft])
  const deleteHistory = useCallback((id: string) => {
    setHistory((h) => h.filter((e) => e.id !== id))
  }, [])
  const historyEntry = useCallback(
    (id: string | null): HistoryEntry | null => (id ? history.find((e) => e.id === id) ?? null : null),
    [history],
  )
  const pushSearch = useCallback((q: string) => setSearchSeed(q), [])
  const clearSearchSeed = useCallback(() => setSearchSeed(''), [])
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
    localStorage.removeItem(K_LANG)
    localStorage.removeItem(K_THEME)
    localStorage.removeItem(K_SETTINGS)
    localStorage.removeItem(K_DRAFT)
    localStorage.removeItem(K_HISTORY)
    localStorage.removeItem('kgbv.lastPdf')
    setSettingsState({ ...DEFAULT_SETTINGS })
    setDraft(makeDefaultDraft(DEFAULT_SETTINGS))
    setHistory([])
    setLangState('hi')
    setThemeState('system')
  }, [])

  const value = useMemo<AppContextValue>(
    () => ({
      lang, setLang, t, theme, setTheme, isDark, settings, setSettings, draft, updateDraft, replaceDraft,
      toggleItem, setItemQty, setMany, addCustom, removeCustom, toggleCustom, setCustomQty, history,
      saveHistory, deleteHistory, historyEntry, searchSeed, pushSearch, clearSearchSeed, exportData, importData, resetAll,
    }),
    [
      lang, setLang, t, theme, setTheme, isDark, settings, setSettings, draft, updateDraft, replaceDraft,
      toggleItem, setItemQty, setMany, addCustom, removeCustom, toggleCustom, setCustomQty, history,
      saveHistory, deleteHistory, historyEntry, searchSeed, pushSearch, clearSearchSeed, exportData, importData, resetAll,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp(): AppContextValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp must be used inside AppProvider')
  return v
}
