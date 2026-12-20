/**
 * Optional File System Access integration: the warden can pick a folder
 * once (e.g. Documents/KGBV) and every exported PDF plus a history.json
 * backup is written there automatically. Permission is re-checked on
 * every app start ("फिर से अनुमति दें" if it was lost).
 *
 * Chromium-only — everywhere else the app keeps its own offline copy in
 * IndexedDB (see storage.ts). Self-contained minimal typings so the build
 * does not depend on experimental lib.dom entries.
 */
import { get, set, del } from 'idb-keyval'
import { K } from './storage'

interface WritableLike {
  write(data: Blob | string): Promise<void>
  close(): Promise<void>
}
interface FileHandleLike {
  createWritable(): Promise<WritableLike>
}
interface DirHandleLike {
  name: string
  getFileHandle(name: string, opts?: { create?: boolean }): Promise<FileHandleLike>
  queryPermission?(desc: { mode: 'read' | 'readwrite' }): Promise<PermissionState>
  requestPermission?(desc: { mode: 'read' | 'readwrite' }): Promise<PermissionState>
}

type PermState = 'granted' | 'prompt' | 'denied' | 'unknown'

export interface FsState {
  supported: boolean
  ready: boolean
  name: string | null
  perm: PermState
}

let handle: DirHandleLike | null = null
let perm: PermState = 'unknown'
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((fn) => fn())
}

export function fsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker === 'function'
  )
}

export function getFsState(): FsState {
  return { supported: fsSupported(), ready: !!handle && perm === 'granted', name: handle?.name ?? null, perm }
}

/** Subscribe to folder/permission changes (used by cards and prompts). */
export function onFsChange(fn: () => void): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

/** Reconnect the stored folder on app start (query only — request needs a user gesture). */
export async function loadFolder(): Promise<void> {
  if (!fsSupported()) return
  try {
    const h = (await get<DirHandleLike>(K.dirHandle)) ?? null
    handle = h
    perm = 'unknown'
    if (h) {
      perm = h.queryPermission ? await h.queryPermission({ mode: 'readwrite' }) : 'granted'
      if (perm !== 'granted' && perm !== 'prompt' && perm !== 'denied') perm = 'granted'
    }
  } catch {
    handle = null
    perm = 'unknown'
  }
  notify()
}

/** User-gesture flow: pick (or re-pick) the backup folder with readwrite access. */
export async function pickFolder(): Promise<boolean> {
  if (!fsSupported()) return false
  const show = (window as unknown as {
    showDirectoryPicker?: (opts?: { id?: string; mode?: string; startIn?: string }) => Promise<DirHandleLike>
  }).showDirectoryPicker
  try {
    const h = await show!({ id: 'kgbv-backup', mode: 'readwrite', startIn: 'documents' })
    if (!h) return false
    perm = h.queryPermission ? await h.queryPermission({ mode: 'readwrite' }) : 'granted'
    if (perm !== 'granted' && h.requestPermission) {
      perm = await h.requestPermission({ mode: 'readwrite' })
    }
    handle = h
    try {
      await set(K.dirHandle, h)
    } catch {
      /* storing the handle failed (rare) — folder still works this session */
    }
    notify()
    return perm === 'granted'
  } catch {
    return false
  }
}

/** Re-grant permission that was lost (from a button tap). */
export async function regrantFolder(): Promise<boolean> {
  if (!handle) return pickFolder()
  try {
    perm = handle.requestPermission ? await handle.requestPermission({ mode: 'readwrite' }) : 'granted'
    notify()
    return perm === 'granted'
  } catch {
    return false
  }
}

/** Forget the folder. */
export async function forgetFolder(): Promise<void> {
  handle = null
  perm = 'unknown'
  try {
    await del(K.dirHandle)
  } catch {
    /* ignore */
  }
  notify()
}

/** Write one file into the connected folder. */
export async function saveFileInFolder(name: string, data: Blob | string): Promise<boolean> {
  if (!handle || perm !== 'granted') return false
  try {
    const fh = await handle.getFileHandle(name, { create: true })
    const w = await fh.createWritable()
    await w.write(data)
    await w.close()
    return true
  } catch {
    // permission was lost mid-flight — cards will offer "फिर से अनुमति दें"
    perm = 'prompt'
    notify()
    return false
  }
}

/** Has she already answered the "grant file access" prompt? */
export async function isFsPrompted(): Promise<boolean> {
  return (await get<boolean>(K.fsPrompted)) ?? false
}

export async function setFsPrompted(): Promise<void> {
  await set(K.fsPrompted, true)
}
