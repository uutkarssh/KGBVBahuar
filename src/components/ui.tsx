import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'

/** Small uppercase mono chip, e.g. "SELECT • TICK • DOWNLOAD v1.0". */
export function MonoChip({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`nb-chip ${className}`}>{children}</span>
}

/** Chunky pill segmented control. opts: [value, label] pairs. */
export function Segmented<T extends string>({
  value,
  onChange,
  opts,
  ariaLabel,
}: {
  value: T
  onChange: (v: T) => void
  opts: { value: T; label: ReactNode; title?: string }[]
  ariaLabel: string
}) {
  return (
    <div className="nb-seg" role="radiogroup" aria-label={ariaLabel}>
      {opts.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          title={o.title}
          className={value === o.value ? 'on' : ''}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Page title block: mono chip, big Hindi title, dashed divider. */
export function PageTitle({ chip, title, sub }: { chip: string; title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <MonoChip>{chip}</MonoChip>
      <h1 className="font-hindi text-3xl sm:text-4xl mt-3 leading-tight">{title}</h1>
      {sub && <p className="font-hindi text-lg opacity-70 mt-1">{sub}</p>}
      <div className="title-divider" />
    </div>
  )
}

/** Big 28px checkbox square (controlled by parent). */
export function Tick({ on, size = 28 }: { on: boolean; size?: number }) {
  return (
    <span className={`ckbox ${on ? 'on' : ''}`} style={{ width: size, height: size }} aria-hidden="true">
      {on && (
        <svg width={size - 6} height={size - 6} viewBox="0 0 24 24" fill="none">
          <path
            d="M4 12.5 L9.5 18 L20 6"
            stroke="#111"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  )
}

/** Confirm modal. */
export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="nb-card-lg p-5 w-full max-w-md">
        <h2 className="font-hindi text-2xl">{title}</h2>
        <p className="font-hindi mt-2 text-lg opacity-80">{message}</p>
        <div className="flex gap-3 mt-5">
          <button className="nb-btn-white flex-1" onClick={onCancel} autoFocus>
            {cancelLabel}
          </button>
          <button className="nb-btn-coral flex-1" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

/** Home stat card: icon in black square + big mono number + small label + tiny arrow badge. */
export function StatCard({
  icon,
  value,
  label,
  yellow = false,
  arrowColor = '#FF6B6B',
  small = false,
}: {
  icon: ReactNode
  value: string
  label: string
  yellow?: boolean
  arrowColor?: string
  small?: boolean
}) {
  return (
    <div className={`nb-card p-3 sm:p-4 relative ${yellow ? '!bg-mustard !text-black' : ''}`}>
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border-2 border-line bg-black text-white flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          {icon}
        </div>
        <div className="min-w-0">
          <div className={`font-mono font-bold leading-none truncate ${small ? 'text-sm sm:text-lg' : 'text-xl sm:text-2xl'}`}>{value}</div>
          <div className={`font-hindi text-xs sm:text-sm truncate ${yellow ? 'text-black/75' : 'opacity-70'}`}>{label}</div>
        </div>
      </div>
      <span
        className="absolute -top-2 -right-2 w-6 h-6 rounded-md border-2 border-line flex items-center justify-center"
        style={{ background: arrowColor }}
        aria-hidden="true"
      >
        <ArrowUpRight size={13} strokeWidth={3} color="#111" />
      </span>
    </div>
  )
}

/** Field label (small mono chip). */
export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label className="font-mono text-[11px] uppercase tracking-widest font-bold block mb-1.5">
      {children}
    </label>
  )
}

/** Chunky progress bar. */
export function ProgressBar({ pct }: { pct: number }) {
  return (
    <div className="nb-bar h-6 flex-1" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
    </div>
  )
}
