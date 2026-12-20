import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Archive, Copy, Download, Eye, Trash2 } from 'lucide-react'
import { useApp } from '../state/AppProvider'
import { ConfirmModal, PageTitle } from '../components/ui'
import { useToast } from '../lib/toast'
import { MONTHS_EN, MONTHS_HI } from '../i18n'
import { countSelected } from '../types'
import type { HistoryEntry } from '../types'

function fmtSaved(ts: number) {
  const d = new Date(ts)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function History() {
  const { t, lang, history, deleteHistory, replaceDraft } = useApp()
  const toast = useToast()
  const navigate = useNavigate()
  const [toDelete, setToDelete] = useState<HistoryEntry | null>(null)

  const months = lang === 'hi' ? MONTHS_HI : MONTHS_EN

  const doDuplicate = (e: HistoryEntry) => {
    const { id: _id, savedAt: _savedAt, ...rest } = e
    replaceDraft(rest)
    toast.push(t('toast_dup'))
    navigate('/checklist')
  }

  const doDelete = () => {
    if (!toDelete) return
    deleteHistory(toDelete.id)
    toast.push(t('toast_deleted'), 'danger')
    setToDelete(null)
  }

  return (
    <div>
      <PageTitle chip={t('history_chip')} title={t('history_title')} sub={t('history_sub')} />

      {history.length === 0 ? (
        <div className="nb-card-lg p-8 text-center max-w-lg mx-auto">
          <Archive size={44} strokeWidth={2.5} className="mx-auto" aria-hidden="true" />
          <h2 className="font-hindi text-2xl mt-3">{t('history_empty')}</h2>
          <p className="font-hindi text-lg opacity-70 mt-1">{t('history_empty_hint')}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {history.map((e) => (
            <div key={e.id} className="nb-card p-4 sm:p-5 flex flex-col sm:flex-row gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-hindi text-2xl">{months[e.monthIndex]}</h3>
                <p className="font-mono text-sm mt-1 opacity-80">
                  {t('date')}: {e.date} · {t('item_count', { n: countSelected(e) })}
                </p>
                <p className="font-mono text-[11px] mt-0.5 opacity-60">{t('saved_on', { date: fmtSaved(e.savedAt) })}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="nb-btn-white font-hindi !text-sm" onClick={() => navigate(`/review?id=${e.id}`)}>
                  <Eye size={16} strokeWidth={2.5} />
                  {t('open')}
                </button>
                <button
                  className="nb-btn-yellow font-hindi !text-sm"
                  onClick={() => navigate(`/review?id=${e.id}&dl=1`)}
                >
                  <Download size={16} strokeWidth={2.5} />
                  {t('redownload')}
                </button>
                <button className="nb-btn-grape font-hindi !text-sm" onClick={() => doDuplicate(e)}>
                  <Copy size={16} strokeWidth={2.5} />
                  {t('duplicate')}
                </button>
                <button
                  className="nb-btn-coral font-hindi !text-sm !min-w-[44px] !px-0"
                  aria-label={`${t('delete')} ${months[e.monthIndex]}`}
                  onClick={() => setToDelete(e)}
                >
                  <Trash2 size={16} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={!!toDelete}
        title={t('delete_confirm_t')}
        message={t('delete_confirm_m', { month: toDelete ? months[toDelete.monthIndex] : '' })}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        onConfirm={doDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
