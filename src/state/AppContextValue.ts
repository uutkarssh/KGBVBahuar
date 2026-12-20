import type { Draft, HistoryEntry, Lang, Settings, ThemeMode } from '../types'
import type { Unit } from '../data/items'

/** Everything the app exposes to components. */
export interface AppContextValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: string, params?: Record<string, string | number>) => string
  theme: ThemeMode
  setTheme: (m: ThemeMode) => void
  isDark: boolean
  settings: Settings
  setSettings: (patch: Partial<Settings>) => void
  draft: Draft
  updateDraft: (patch: Partial<Draft>) => void
  replaceDraft: (d: Draft) => void
  toggleItem: (serial: number, checked: boolean) => void
  setItemQty: (serial: number, qty: string) => void
  setMany: (serials: number[], checked: boolean) => void
  addCustom: (name: string, unit: Unit) => void
  removeCustom: (index: number) => void
  toggleCustom: (index: number, checked: boolean) => void
  setCustomQty: (index: number, qty: string) => void
  history: HistoryEntry[]
  saveHistory: (pdfBlob?: Blob) => HistoryEntry
  deleteHistory: (id: string) => void
  historyEntry: (id: string | null) => HistoryEntry | null
  lastPdfTs: number | null
  setLastPdf: (ts: number) => void
  lastBackup: number | null
  setLastBackup: (ts: number) => void
  searchSeed: string
  pushSearch: (q: string) => void
  clearSearchSeed: () => void
  exportData: () => string
  importData: (json: string) => boolean
  resetAll: () => void
}
