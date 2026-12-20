import type { Unit } from './data/items'

export type Lang = 'hi' | 'en'
export type ThemeMode = 'light' | 'dark' | 'system'

export interface Settings {
  wardenName: string
  designation: string
  schoolName: string
  location: string
  session: string
}

export interface ItemSel {
  checked: boolean
  qty: string
}

export interface CustomItem {
  name: string
  unit: Unit
  checked: boolean
  qty: string
}

export interface Draft {
  monthIndex: number
  date: string // dd/mm/yyyy
  place: string
  sigName: string
  items: Record<number, ItemSel> // serial 1..70
  custom: CustomItem[] // up to 10, PDF rows 71..80
  updatedAt: number
}

export interface HistoryEntry extends Draft {
  id: string
  savedAt: number
  /** size in bytes of the PDF Blob stored in IndexedDB (kgbv.pdf.<id>) */
  pdfSize?: number
}

export const APP_VERSION = '1.0.0'
export const DEFAULT_SETTINGS: Settings = {
  wardenName: 'श्रीमती अंजना मौर्य',
  designation: 'वार्डेन',
  schoolName: 'कस्तूरबा गाँधी बालिका विद्यालय',
  location: 'बहुआर, मीरजापुर',
  session: '2026-27',
}

export function nextMonthIndex(d = new Date()): number {
  return d.getMonth() + 1 > 11 ? 0 : d.getMonth() + 1
}

export function todayStr(d = new Date()): string {
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}/${d.getFullYear()}`
}

export function fmtDateForPrint(date: string): string {
  const parts = date.split('/')
  if (parts.length === 3 && parts.every((p) => p.trim() !== '')) {
    return `${parts[0].trim()} / ${parts[1].trim()} / ${parts[2].trim()}`
  }
  return todayStr()
    .split('/')
    .join(' / ')
}

export function makeDefaultDraft(settings: Settings): Draft {
  return {
    monthIndex: nextMonthIndex(),
    date: todayStr(),
    place: settings.location,
    sigName: settings.wardenName,
    items: {},
    custom: [],
    updatedAt: Date.now(),
  }
}

export function countSelected(d: Draft): number {
  let n = 0
  for (let i = 1; i <= 70; i++) if (d.items[i]?.checked) n++
  for (const c of d.custom) if (c.checked) n++
  return n
}
