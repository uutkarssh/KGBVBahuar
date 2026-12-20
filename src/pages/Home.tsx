import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarDays, ClipboardCheck, FileDown, Package, Play } from 'lucide-react'
import { useApp } from '../state/AppProvider'
import { ConfirmModal, MonoChip, StatCard } from '../components/ui'
import { countSelected, makeDefaultDraft } from '../types'
import { MONTHS_EN, MONTHS_HI } from '../i18n'
import { useToast } from '../lib/toast'

export default function Home() {
  const { t, lang, settings, draft, replaceDraft } = useApp()
  const navigate = useNavigate()
  const toast = useToast()
  const [confirmNew, setConfirmNew] = useState(false)

  const selected = useMemo(() => countSelected(draft), [draft])
  const hasDraft = selected > 0 || draft.custom.length > 0

  const lastPdf = (() => {
    try {
      const v = localStorage.getItem('kgbv.lastPdf')
      return v ? new Date(Number(v)) : null
    } catch {
      return null
    }
  })()

  const startNew = () => {
    if (hasDraft) {
      setConfirmNew(true)
      return
    }
    doStart()
  }

  const doStart = () => {
    replaceDraft(makeDefaultDraft(settings))
    setConfirmNew(false)
    toast.push(t('toast_new_draft'))
    navigate('/checklist')
  }

  const steps = [
    { t: t('howto_1_t'), d: t('howto_1_d'), bg: 'bg-grape' },
    { t: t('howto_2_t'), d: t('howto_2_d'), bg: 'bg-coral' },
    { t: t('howto_3_t'), d: t('howto_3_d'), bg: 'bg-teal' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <MonoChip>{t('hero_chip')}</MonoChip>
      </div>

      {/* greeting */}
      <h2 className="font-hindi text-2xl sm:text-3xl mt-4">{t('greeting', { name: settings.wardenName })}</h2>

      {/* hero — solid yellow in BOTH themes with fixed dark text (F) */}
      <section className="nb-card-lg mt-4 p-5 sm:p-8 relative overflow-hidden" style={{ background: '#FFD93D', color: '#111' }}>
        <div className="absolute -right-6 -bottom-8 w-32 h-32 bg-black rotate-12 rounded-2xl hidden sm:block" aria-hidden="true" />
        <h1 className="font-hindi text-3xl sm:text-5xl leading-tight max-w-[90%] text-[#111]">{t('hero_title')}</h1>
        <p className="font-hindi text-lg sm:text-xl mt-2 max-w-[85%] text-[#111111]/80">{t('hero_sub')}</p>
        <button
          className="nb-btn font-hindi !text-xl sm:!text-2xl !px-6 !py-4 mt-6"
          style={{ background: '#ffffff', color: '#111', borderColor: '#000', boxShadow: '4px 4px 0 #000' }}
          onClick={startNew}
        >
          <Play size={24} strokeWidth={2.5} />
          {t('hero_cta')}
        </button>
      </section>

      {/* stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6" aria-label={t('stat_selected')}>
        <StatCard
          yellow
          icon={<ClipboardCheck size={20} strokeWidth={2.5} />}
          value={String(selected)}
          label={t('stat_selected')}
          arrowColor="#FF6B6B"
        />
        <StatCard
          icon={<Package size={20} strokeWidth={2.5} />}
          value={String(70 + draft.custom.length)}
          label={t('stat_total')}
          arrowColor="#A78BFA"
        />
        <StatCard
          icon={<CalendarDays size={20} strokeWidth={2.5} />}
          value={lang === 'hi' ? MONTHS_HI[draft.monthIndex] : MONTHS_EN[draft.monthIndex]}
          label={t('stat_month')}
          arrowColor="#4ECDC4"
        />
        <StatCard
          small
          icon={<FileDown size={20} strokeWidth={2.5} />}
          value={lastPdf ? `${String(lastPdf.getDate()).padStart(2, '0')}/${String(lastPdf.getMonth() + 1).padStart(2, '0')}/${String(lastPdf.getFullYear()).slice(-2)}` : t('never')}
          label={t('stat_last_pdf')}
          arrowColor="#FF5D8F"
        />
      </section>

      {/* continue draft */}
      {hasDraft && (
        <section className="nb-card bg-teal mt-6 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <h3 className="font-hindi text-xl sm:text-2xl text-black">{t('continue_draft')}</h3>
            <p className="font-hindi text-black/70 mt-0.5">
              {t('continue_draft_sub', {
                month: lang === 'hi' ? MONTHS_HI[draft.monthIndex] : MONTHS_EN[draft.monthIndex],
                count: selected,
              })}
            </p>
          </div>
          <button className="nb-btn-black font-hindi !text-lg" onClick={() => navigate('/checklist')}>
            {t('continue')} <ArrowRight size={20} strokeWidth={2.5} />
          </button>
        </section>
      )}

      {/* how-to strip */}
      <section className="mt-8">
        <h3 className="font-hindi text-2xl mb-1">{t('howto_title')}</h3>
        <div className="title-divider mb-4" />
        <div className="grid sm:grid-cols-3 gap-4">
          {steps.map((s, i) => (
            <div key={i} className="nb-card p-4 relative">
              <span
                className={`w-9 h-9 rounded-xl border-3 border-line ${s.bg} text-black font-mono font-bold flex items-center justify-center text-lg`}
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <h4 className="font-hindi text-xl mt-3">{s.t}</h4>
              <p className="font-hindi opacity-75 mt-1 text-lg">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <ConfirmModal
        open={confirmNew}
        title={t('new_draft_t')}
        message={t('new_draft_m')}
        confirmLabel={t('confirm')}
        cancelLabel={t('cancel')}
        onConfirm={doStart}
        onCancel={() => setConfirmNew(false)}
      />
    </div>
  )
}
