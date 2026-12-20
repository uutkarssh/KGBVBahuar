import { useEffect, useMemo, useState } from 'react'
import { CheckSquare, Plus, Search, Trash2 } from 'lucide-react'
import { useApp } from '../state/AppProvider'
import { FieldLabel, MonoChip, PageTitle, ProgressBar, Tick } from '../components/ui'
import { DAILY_ITEMS, FOOD_ITEMS, ITEMS, UNITS, UNIT_HI } from '../data/items'
import type { Unit } from '../data/items'
import { MONTHS_EN, MONTHS_HI } from '../i18n'

type Tab = 'food' | 'daily' | 'custom'

const DEV_SIGNS = /[\u093A-\u094F\u0951-\u0957\u0962\u0963\u0964\u0965]/g

function loose(s: string) {
  return s.toLowerCase().replace(DEV_SIGNS, '').replace(/\s+/g, ' ').trim()
}

function ItemRow({
  serial,
  codeChip,
  hiName,
  enName,
  unitHi,
  checked,
  qty,
  onToggle,
  onQty,
  onRemove,
  t,
}: {
  serial: number
  codeChip: string
  hiName: string
  enName: string
  unitHi: string
  checked: boolean
  qty: string
  onToggle: () => void
  onQty: (v: string) => void
  onRemove?: () => void
  t: (k: string, p?: Record<string, string | number>) => string
}) {
  return (
    // two-line card: line 1 = tick · serial · code · name, line 2 = unit (+ qty when ticked)
    <div
      className={`nb-card !rounded-2xl p-3 cursor-pointer ${checked ? 'item-on' : ''}`}
      role="checkbox"
      aria-checked={checked}
      aria-label={`${serial}. ${hiName} / ${enName}`}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          onToggle()
        }
      }}
    >
      {/* line 1 */}
      <div className="flex items-start gap-2.5 min-w-0">
        <span className="pt-0.5 shrink-0">
          <Tick on={checked} size={28} />
        </span>
        <span className="font-mono font-bold text-lg w-7 text-center shrink-0 pt-0.5" aria-hidden="true">
          {serial}
        </span>
        <span className="font-mono text-[11px] bg-mustard border-2 border-line rounded-md px-1.5 py-0.5 shrink-0 text-black mt-1" aria-hidden="true">
          {codeChip}
        </span>
        <span className="flex-1 min-w-0">
          <span className="block font-hindi text-lg leading-snug break-words">{hiName}</span>
          {enName && <span className="block font-grotesk text-xs opacity-60 leading-tight break-words">{enName}</span>}
        </span>
      </div>
      {/* line 2 */}
      <div className="flex items-center gap-2 mt-2 pl-[44px]">
        <span className="font-mono text-[10px] uppercase border-2 border-line rounded-md px-1.5 py-0.5 shrink-0">{unitHi}</span>
        {checked && (
          <span onClick={(e) => e.stopPropagation()} className="min-w-0">
            <input
              className="nb-input !min-h-[40px] w-32 font-mono !px-2 text-center"
              inputMode="numeric"
              placeholder={t('qty_ph')}
              aria-label={`${t('qty')} ${hiName}`}
              value={qty}
              onChange={(e) => onQty(e.target.value.replace(/[^0-9./]/g, ''))}
            />
          </span>
        )}
        {onRemove && (
          <button
            className="nb-btn-coral !min-h-[40px] !min-w-[40px] !px-0 shrink-0 ml-auto"
            aria-label={`${t('delete')} ${hiName}`}
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
          >
            <Trash2 size={18} strokeWidth={2.5} />
          </button>
        )}
      </div>
    </div>
  )
}

export default function Checklist() {
  const { t, lang, draft, updateDraft, toggleItem, setItemQty, setMany, addCustom, removeCustom, toggleCustom, setCustomQty, searchSeed, clearSearchSeed } = useApp()
  const [tab, setTab] = useState<Tab>('food')
  const [query, setQuery] = useState('')
  const [newName, setNewName] = useState('')
  const [newUnit, setNewUnit] = useState<Unit>('Kilogram')

  // consume the search seed pushed by the topbar / initial mount
  useEffect(() => {
    if (searchSeed) {
      setQuery(searchSeed)
      clearSearchSeed()
    }
    const fn = (e: Event) => setQuery((e as CustomEvent).detail ?? '')
    window.addEventListener('kgbv:search', fn)
    return () => window.removeEventListener('kgbv:search', fn)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const selectedCount = useMemo(() => {
    let n = 0
    for (let i = 1; i <= 70; i++) if (draft.items[i]?.checked) n++
    for (const c of draft.custom) if (c.checked) n++
    return n
  }, [draft])

  const qLoose = loose(query)
  const searching = qLoose.length > 0

  const results = useMemo(() => {
    if (!searching) return []
    return ITEMS.filter((it) => {
      const hay = loose(`${it.hi} ${it.en} ${it.code}`)
      return hay.includes(qLoose) || loose(it.hi).includes(qLoose) || String(it.code) === query.trim()
    })
  }, [qLoose, searching, query])

  const visible = useMemo(() => {
    if (tab === 'food') return FOOD_ITEMS
    if (tab === 'daily') return DAILY_ITEMS
    return []
  }, [tab])

  const months = lang === 'hi' ? MONTHS_HI : MONTHS_EN

  const stdRow = (serial: number) => {
    const it = ITEMS[serial - 1]
    const sel = draft.items[serial] ?? { checked: false, qty: '' }
    return (
      <ItemRow
        key={serial}
        serial={serial}
        codeChip={String(it.code)}
        hiName={it.hi}
        enName={it.en}
        unitHi={UNIT_HI[it.unit]}
        checked={sel.checked}
        qty={sel.qty}
        t={t}
        onToggle={() => toggleItem(serial, !sel.checked)}
        onQty={(v) => setItemQty(serial, v)}
      />
    )
  }

  const doAddCustom = () => {
    const name = newName.trim()
    if (!name || draft.custom.length >= 10) return
    addCustom(name, newUnit)
    setNewName('')
  }

  return (
    <div>
      <PageTitle chip={t('checklist_chip')} title={t('checklist_title')} sub={t('checklist_sub')} />

      {/* G: only the search box + progress text are sticky, one compact 56px bar */}
      <div className="sticky top-[67px] sm:top-16 z-30 bg-bg -mx-4 px-4 border-b-3 border-line">
        <div className="flex items-center gap-2.5 h-[53px]">
          <div className="relative flex-1 min-w-0">
            <Search size={18} strokeWidth={2.5} className="absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              className="nb-input font-hindi"
              style={{ paddingLeft: 44 }}
              placeholder={t('search_items')}
              aria-label={t('search')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <span className="font-mono font-bold text-sm whitespace-nowrap shrink-0" aria-live="polite">
            {t('selected_count', { n: selectedCount, t: 70 })}
          </span>
        </div>
      </div>

      {/* G: month, tabs and buttons in a normal non-sticky area above the list */}
      <div className="flex flex-col gap-3 mt-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <FieldLabel>{t('month')}</FieldLabel>
            <select
              className="nb-select font-hindi w-full"
              aria-label={t('month')}
              value={draft.monthIndex}
              onChange={(e) => updateDraft({ monthIndex: Number(e.target.value) })}
            >
              {months.map((m, i) => (
                <option key={m} value={i}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-0 hidden sm:flex items-center pb-1" aria-hidden="true">
            <ProgressBar pct={(selectedCount / 70) * 100} />
          </div>
        </div>

        {!searching && (
          <div className="flex gap-2 flex-wrap" role="tablist">
            {(
              [
                ['food', t('tab_food')],
                ['daily', t('tab_daily')],
                ['custom', t('tab_custom')],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                className={`nb-btn font-hindi !text-sm sm:!text-base !px-3 !py-2 ${tab === k ? 'bg-black text-white dark:bg-[#FFF8EC] dark:text-[#14110F]' : 'bg-card'}`}
                onClick={() => setTab(k)}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button className="nb-btn-white font-hindi !text-sm sm:!text-base" onClick={() => setMany(ITEMS.map((i) => i.serial), true)}>
            <CheckSquare size={16} strokeWidth={2.5} />
            {t('select_all')}
          </button>
          <button
            className="nb-btn-coral font-hindi !text-sm sm:!text-base"
            onClick={() => {
              setMany(ITEMS.map((i) => i.serial), false)
              draft.custom.forEach((c, i) => toggleCustom(i, false))
            }}
          >
            {t('clear_all')}
          </button>
        </div>
      </div>

      {/* list */}
      <div className="flex flex-col gap-2.5">
        {searching ? (
          results.length > 0 ? (
            <>
              <MonoChip className="mb-1">{t('search_results')} · {results.length}</MonoChip>
              {results.map((it) => stdRow(it.serial))}
            </>
          ) : (
            <div className="nb-card p-6 text-center font-hindi text-xl">{t('no_results')}</div>
          )
        ) : tab === 'custom' ? (
          <>
            <div className="nb-card p-3 sm:p-4">
              <FieldLabel>{t('add_custom')}</FieldLabel>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  className="nb-input flex-1 font-hindi"
                  placeholder={t('add_custom_name_ph')}
                  aria-label={t('add_custom_name_ph')}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && doAddCustom()}
                />
                <select
                  className="nb-select sm:!w-36 font-hindi"
                  aria-label={t('unit')}
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value as Unit)}
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {UNIT_HI[u]}
                    </option>
                  ))}
                </select>
                <button className="nb-btn-yellow font-hindi !text-base" onClick={doAddCustom} aria-label={t('add_btn')}>
                  <Plus size={18} strokeWidth={2.5} />
                  {t('add_btn')}
                </button>
              </div>
              {draft.custom.length >= 10 && <p className="font-hindi text-sm mt-2 opacity-70">{t('custom_limit')}</p>}
            </div>
            {draft.custom.length === 0 ? (
              <div className="nb-card p-6 text-center font-hindi text-xl opacity-80">{t('no_custom')}</div>
            ) : (
              draft.custom.map((c, i) => (
                <ItemRow
                  key={i}
                  serial={71 + i}
                  codeChip="—"
                  hiName={c.name}
                  enName=""
                  unitHi={UNIT_HI[c.unit]}
                  checked={c.checked}
                  qty={c.qty}
                  t={t}
                  onToggle={() => toggleCustom(i, !c.checked)}
                  onQty={(v) => setCustomQty(i, v)}
                  onRemove={() => removeCustom(i)}
                />
              ))
            )}
          </>
        ) : (
          visible.map((it) => stdRow(it.serial))
        )}
      </div>
    </div>
  )
}
