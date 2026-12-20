import { createContext, useCallback, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { CheckCircle2, Info, XCircle } from 'lucide-react'

type ToastKind = 'ok' | 'info' | 'danger'

interface ToastItem {
  id: number
  msg: string
  kind: ToastKind
}

const ToastCtx = createContext<{ push: (msg: string, kind?: ToastKind) => void } | null>(null)

export function useToast() {
  const v = useContext(ToastCtx)
  if (!v) throw new Error('useToast must be used inside ToastProvider')
  return v
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const push = useCallback((msg: string, kind: ToastKind = 'ok') => {
    const id = Date.now() + Math.random()
    setItems((arr) => [...arr.slice(-2), { id, msg, kind }])
    window.setTimeout(() => setItems((arr) => arr.filter((i) => i.id !== id)), 3200)
  }, [])

  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div
        className="fixed z-[100] bottom-[calc(136px+env(safe-area-inset-bottom))] lg:bottom-6 right-4 left-4 lg:left-auto lg:w-96 flex flex-col gap-2"
        aria-live="polite"
        role="status"
      >
        {items.map((i) => (
          <div
            key={i.id}
            className="nb-toast flex items-center gap-2 text-sm sm:text-base"
            style={{
              background:
                i.kind === 'danger' ? '#FF6B6B' : i.kind === 'info' ? '#A78BFA' : '#B8F34A',
              color: '#111',
            }}
          >
            {i.kind === 'ok' ? (
              <CheckCircle2 size={20} strokeWidth={2.5} />
            ) : i.kind === 'danger' ? (
              <XCircle size={20} strokeWidth={2.5} />
            ) : (
              <Info size={20} strokeWidth={2.5} />
            )}
            <span className="font-hindi">{i.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
