import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Copy, Download, FileText, Printer, Share2 } from 'lucide-react'
import { useApp } from '../state/AppProvider'
import { FieldLabel, MonoChip, PageTitle } from '../components/ui'
import Sheet from '../components/Sheet'
import { downloadBlob, sheetToPdfBlob } from '../lib/pdf'
import { useToast } from '../lib/toast'
import { MONTHS_EN, MONTHS_HI } from '../i18n'
import { countSelected, fmtDateForPrint } from '../types'
import { ITEMS, UNIT_HI } from '../data/items'
import { getFsState, onFsChange, pickFolder, saveFileInFolder, isFsPrompted, setFsPrompted } from '../lib/fs'
import { requestPersist } from '../lib/storage'

function fileName(monthIndex: number, session: string) {
  return `KGBV_Maangpatra_${MONTHS_EN[monthIndex]}_${session.replace(/\//g, '-')}.pdf`
}

export default function Review() {
  const { t, lang, draft, settings, updateDraft, historyEntry, saveHistory, replaceDraft, exportData, setLastPdf, setLastBackup } = useApp()
  const toast = useToast()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [busy, setBusy] = useState(false)

  // after-export dialog (backup offer + first-time file-access prompt)
  const [showAfter, setShowAfter] = useState(false)
  const [fsState, setFsState] = useState(getFsState())
  const [fsPrompted, setFsPromptedFlag] = useState(true)
  useEffect(() => onFsChange(() => setFsState(getFsState())), [])
  useEffect(() => {
    void isFsPrompted().then((v) => setFsPromptedFlag(v))
  }, [])

  const histId = params.get('id')
  const entry = useMemo(() => historyEntry(histId), [historyEntry, histId])
  const histMode = !!entry

  const data = entry ?? draft
  const selectedCount = useMemo(() => countSelected(data), [data])

  // scaled live preview
  const wrapRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.4)

  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth
      setScale(Math.min(1, w / 794, 620 / 1123))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const doDownload = useCallback(async () => {
    const sheetEl = document.getElementById('pdf-sheet')
    if (!sheetEl || busy) return
    setBusy(true)
    try {
      const blob = await sheetToPdfBlob(sheetEl)
      const name = fileName(data.monthIndex, settings.session)
      downloadBlob(blob, name)
      toast.push(t('toast_pdf_ok'))
      if (!histMode) {
        saveHistory(blob)
        setLastPdf(Date.now())
        void requestPersist()
        toast.push(t('toast_saved_history'))
        // auto-save into the connected folder (if she granted access)
        if (getFsState().ready) {
          const okPdf = await saveFileInFolder(name, blob)
          const okJson = await saveFileInFolder(
            'history.json',
            new Blob([exportData()], { type: 'application/json' }),
          )
          if (okPdf && okJson) {
            setLastBackup(Date.now())
            toast.push(t('fs_saved_toast'))
          }
        }
        setShowAfter(true)
      }
    } catch {
      toast.push(t('toast_save_fail'), 'danger')
    } finally {
      setBusy(false)
    }
  }, [busy, data, settings, histMode, saveHistory, setLastPdf, setLastBackup, exportData, toast, t])

  // "Share/Save backup" (JSON) offered after each export
  const doBackup = useCallback(async () => {
    try {
      const stamp = new Date().toISOString().slice(0, 10)
      const name = `KGBV_Backup_${stamp}.json`
      const json = exportData()
      const file = new File([json], name, { type: 'application/json' })
      const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean }
      if (nav.canShare && nav.canShare({ files: [file] })) {
        await nav.share({ files: [file], title: name })
      } else {
        downloadBlob(new Blob([json], { type: 'application/json' }), name)
      }
      setLastBackup(Date.now())
      toast.push(t('toast_backup_ok'))
      setShowAfter(false)
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return // share sheet cancelled
      toast.push(t('toast_backup_fail'), 'danger')
    }
  }, [exportData, setLastBackup, toast, t])

  const grantFolderNow = useCallback(async () => {
    const ok = await pickFolder()
    await setFsPrompted()
    setFsPromptedFlag(true)
    toast.push(ok ? t('fs_connected') : t('fs_regrant_fail'), ok ? 'ok' : 'danger')
  }, [toast, t])

  const askLater = useCallback(async () => {
    await setFsPrompted()
    setFsPromptedFlag(true)
  }, [])

  const doShare = useCallback(async () => {
    const sheetEl = document.getElementById('pdf-sheet')
    if (!sheetEl || busy) return
    setBusy(true)
    try {
      const name = fileName(data.monthIndex, settings.session)
      const blob = await sheetToPdfBlob(sheetEl)
      const file = new File([blob], name, { type: 'application/pdf' })
      const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean }
      if (nav.canShare && nav.canShare({ files: [file] })) {
        await nav.share({ files: [file], title: name })
        toast.push(t('toast_share_ok'))
      } else {
        downloadBlob(blob, name)
        toast.push(t('toast_share_no'), 'info')
      }
    } catch {
      /* user cancelled */
    } finally {
      setBusy(false)
    }
  }, [busy, data, settings, toast, t])

  const doPrint = useCallback(() => {
    toast.push(t('toast_print_hint'), 'info')
    window.setTimeout(() => window.print(), 250)
  }, [toast, t])

  const doDuplicate = useCallback(() => {
    const { id: _id, savedAt: _savedAt, ...rest } = entry!
    replaceDraft(rest)
    toast.push(t('toast_dup'))
    navigate('/checklist')
  }, [entry, replaceDraft, toast, t, navigate])

  // auto-download when opened from history with ?dl=1
  useEffect(() => {
    if (params.get('dl') === '1' && entry) {
      setParams({}, { replace: true })
      window.setTimeout(() => doDownload(), 400)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const months = lang === 'hi' ? MONTHS_HI : MONTHS_EN

  const selectedRows = useMemo(() => {
    const rows: { serial: number; name: string; qty: string }[] = []
    for (let s = 1; s <= 70; s++) {
      const sel = data.items[s]
      if (sel?.checked) rows.push({ serial: s, name: ITEMS[s - 1].hi, qty: sel.qty })
    }
    data.custom.forEach((c, i) => {
      if (c.checked) rows.push({ serial: 71 + i, name: c.name, qty: c.qty })
    })
    return rows
  }, [data])

  if (!histMode && selectedCount === 0) {
    return (
      <div>
        <PageTitle chip={t('review_chip')} title={t('review_title')} />
        <div className="nb-card-lg p-8 text-center max-w-lg mx-auto">
          <FileText size={44} strokeWidth={2.5} className="mx-auto" aria-hidden="true" />
          <h2 className="font-hindi text-2xl mt-3">{t('no_selection')}</h2>
          <p className="font-hindi text-lg opacity-70 mt-1">{t('no_selection_hint')}</p>
          <button className="nb-btn-yellow font-hindi !text-xl mt-6" onClick={() => navigate('/checklist')}>
            {t('go_checklist')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageTitle chip={t('review_chip')} title={t('review_title')} sub={histMode ? t('viewing_history') : undefined} />

      {histMode && (
        <div className="flex flex-wrap gap-2 mb-4">
          <button className="nb-btn-white font-hindi" onClick={() => navigate('/review')}>
            <ArrowLeft size={18} strokeWidth={2.5} />
            {t('back_to_current')}
          </button>
          <button className="nb-btn-grape font-hindi" onClick={doDuplicate}>
            <Copy size={18} strokeWidth={2.5} />
            {t('duplicate_as_draft')}
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-[minmax(300px,380px),1fr] gap-5 items-start">
        {/* left: fields + summary */}
        <div className="flex flex-col gap-5 min-w-0">
          <div className="nb-card p-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>{t('month')}</FieldLabel>
                <select
                  className="nb-select font-hindi"
                  aria-label={t('month')}
                  disabled={histMode}
                  value={data.monthIndex}
                  onChange={(e) => updateDraft({ monthIndex: Number(e.target.value) })}
                >
                  {months.map((m, i) => (
                    <option key={m} value={i}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel>{t('date')}</FieldLabel>
                <input
                  className="nb-input font-mono"
                  aria-label={t('date_hint')}
                  disabled={histMode}
                  value={data.date}
                  onChange={(e) => updateDraft({ date: e.target.value.slice(0, 10) })}
                />
              </div>
              <div className="col-span-2">
                <FieldLabel>{t('place')}</FieldLabel>
                <input
                  className="nb-input font-hindi"
                  aria-label={t('place')}
                  disabled={histMode}
                  value={data.place}
                  onChange={(e) => updateDraft({ place: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <FieldLabel>{t('signature_name')}</FieldLabel>
                <input
                  className="nb-input font-hindi"
                  aria-label={t('signature_name')}
                  disabled={histMode}
                  value={data.sigName}
                  onChange={(e) => updateDraft({ sigName: e.target.value })}
                />
              </div>
            </div>
            <p className="font-mono text-[11px] mt-2 opacity-60">{t('date_hint')} · {fmtDateForPrint(data.date)}</p>
          </div>

          <div className="nb-card p-4">
            <MonoChip>{t('summary_title')}</MonoChip>
            <ul className="mt-3 flex flex-col gap-1.5 max-h-72 overflow-auto pr-1">
              {selectedRows.map((r) => (
                <li key={r.serial} className="flex items-center gap-2 font-hindi text-lg">
                  <span className="font-mono text-[11px] bg-mustard border-2 border-line rounded-md px-1 min-w-[30px] text-center">
                    {r.serial}
                  </span>
                  <span className="flex-1 truncate">{r.name}</span>
                  {r.qty && <span className="font-mono text-sm">{r.qty}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* right: actions + preview */}
        <div className="flex flex-col gap-4 min-w-0">
          <div className="flex flex-col sm:flex-row gap-3">
            <button className="nb-btn-yellow font-hindi !text-xl !py-4 flex-1" onClick={doDownload} disabled={busy}>
              <Download size={22} strokeWidth={2.5} />
              {busy ? t('making_pdf') : t('btn_download_pdf')}
            </button>
            <button className="nb-btn-white font-hindi !text-lg !py-4" onClick={doPrint}>
              <Printer size={20} strokeWidth={2.5} />
              {t('btn_print')}
            </button>
            <button className="nb-btn-grape font-hindi !text-lg !py-4" onClick={doShare} disabled={busy}>
              <Share2 size={20} strokeWidth={2.5} />
              {t('btn_share')}
            </button>
          </div>

          <div className="nb-card-lg p-3 sm:p-4">
            <div className="flex items-center justify-between mb-3">
              <MonoChip>{t('preview_title')}</MonoChip>
              <span className="font-mono text-[10px] opacity-60">A4 · 794×1123</span>
            </div>
            <div ref={wrapRef} className="w-full">
              <div
                style={{ width: 794 * scale, height: 1123 * scale, margin: '0 auto' }}
                className="overflow-hidden border-2 border-line rounded-lg bg-white"
              >
                <div style={{ width: 794, height: 1123, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
                  <Sheet draft={data} settings={settings} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* after-export dialog: backup offer + one-time file-access prompt */}
      {showAfter && (
        <div
          className="fixed inset-0 z-[95] bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t('backup_title')}
        >
          <div className="nb-card-lg p-5 w-full max-w-md">
            <h2 className="font-hindi text-2xl">{t('backup_title')}</h2>
            <p className="font-hindi text-base mt-2 opacity-80 leading-relaxed">{t('backup_desc')}</p>
            <div className="flex flex-col gap-3 mt-5">
              <button className="nb-btn-yellow font-hindi w-full" onClick={doBackup}>
                <Share2 size={18} strokeWidth={2.5} />
                {t('backup_save')}
              </button>
              {fsState.supported && !fsState.ready && !fsPrompted && (
                <div className="border-t-[3px] border-dashed border-line pt-4">
                  <h3 className="font-hindi text-lg">{t('fs_prompt_title')}</h3>
                  <p className="font-hindi text-sm leading-relaxed mt-1 opacity-75">{t('fs_prompt_desc')}</p>
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <button className="nb-btn-white font-hindi" onClick={grantFolderNow}>
                      {t('fs_now')}
                    </button>
                    <button className="nb-btn-coral font-hindi" onClick={askLater}>
                      {t('fs_later')}
                    </button>
                  </div>
                </div>
              )}
              <button className="nb-btn-black font-hindi w-full" onClick={() => setShowAfter(false)}>
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* hidden capture + print sheet (portal so print CSS can hide #root) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <Sheet draft={data} settings={settings} domId="pdf-sheet" />,
          document.body,
        )}
    </div>
  )
}
