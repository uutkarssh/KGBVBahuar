/**
 * IndexedDB-backed storage for ALL app data (draft, history, settings,
 * PDF blobs, backup folder handle). Replaces the old localStorage keys —
 * anything still in localStorage is migrated on first run so nothing is
 * lost. localStorage proved unreliable for the History in installed PWAs
 * (browsers may evict or clear it), while IndexedDB plus
 * navigator.storage.persist() keeps the data durable and offline.
 */
import { get, set, del, keys } from 'idb-keyval'

export const K = {
  lang: 'kgbv.lang',
  theme: 'kgbv.theme',
  settings: 'kgbv.settings',
  draft: 'kgbv.draft',
  history: 'kgbv.history',
  lastPdf: 'kgbv.lastPdf',
  lastBackup: 'kgbv.lastBackup',
  dirHandle: 'kgbv.dirHandle',
  fsPrompted: 'kgbv.fsPrompted',
  migrated: 'kgbv.migrated',
} as const

export const pdfKey = (id: string) => `kgbv.pdf.${id}`

/** Values loaded once before React renders, so useState initializers stay sync. */
export const boot: {
  lang: string | null
  theme: string | null
  settings: unknown
  draft: unknown
  history: unknown
  lastPdf: number | null
  lastBackup: number | null
} = { lang: null, theme: null, settings: null, draft: null, history: null, lastPdf: null, lastBackup: null }

/** One-time migration: copy the old localStorage data into IndexedDB. */
async function migrateLocalStorage(): Promise<void> {
  const jsonKeys = [K.settings, K.draft, K.history]
  const allKeys = [...jsonKeys, K.lang, K.theme, K.lastPdf]
  let found = false
  const writes: Promise<unknown>[] = []

  for (const key of allKeys) {
    const raw = localStorage.getItem(key)
    if (raw === null) continue
    found = true
    let value: unknown
    if ((jsonKeys as readonly string[]).includes(key)) {
      try {
        value = JSON.parse(raw)
      } catch {
        continue
      }
    } else if (key === K.lastPdf) {
      const n = Number(raw)
      if (!Number.isFinite(n)) continue
      value = n
    } else {
      value = raw
    }
    // if a previous migration already wrote this key, IndexedDB is newer — keep it
    writes.push(get(key).then((existing) => (existing === undefined ? set(key, value) : undefined)))
  }

  await Promise.all(writes)
  // remove only after every write succeeded
  if (found) for (const key of allKeys) localStorage.removeItem(key)
}

/** Call once before React renders; fills `boot` with the stored values. */
export async function initStorage(): Promise<void> {
  // migrate localStorage exactly once, on the very first run of this version
  try {
    if ((await get(K.migrated)) !== true) {
      await migrateLocalStorage()
      await set(K.migrated, true)
    }
  } catch {
    /* storage broken — the app runs with defaults; migration retries next load */
  }
  const [lang, theme, settings, draft, history, lastPdf, lastBackup] = await Promise.all([
    get<string>(K.lang),
    get<string>(K.theme),
    get(K.settings),
    get(K.draft),
    get(K.history),
    get<number>(K.lastPdf),
    get<number>(K.lastBackup),
  ])
  boot.lang = lang ?? null
  boot.theme = theme ?? null
  boot.settings = settings ?? null
  boot.draft = draft ?? null
  boot.history = history ?? null
  boot.lastPdf = lastPdf ?? null
  boot.lastBackup = lastBackup ?? null
}

export const idbSet = (key: string, value: unknown) => set(key, value)
export const idbGet = <T>(key: string) => get<T>(key)
export const idbDel = (key: string) => del(key)

/** The PDF Blob stored for one history entry (used for offline re-download). */
export async function getPdfBlob(id: string): Promise<Blob | undefined> {
  return get<Blob>(pdfKey(id))
}

export async function deleteAllPdfBlobs(): Promise<void> {
  try {
    const all = await keys()
    await Promise.all(all.filter((k) => String(k).startsWith('kgbv.pdf.')).map((k) => del(k)))
  } catch {
    /* ignore */
  }
}

/** Ask the browser to keep our data forever (no eviction). */
export async function requestPersist(): Promise<void> {
  try {
    if (navigator.storage && navigator.storage.persist) await navigator.storage.persist()
  } catch {
    /* ignore */
  }
}
