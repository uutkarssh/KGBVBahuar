import { useRef, useState } from 'react'
import { Download, RotateCcw, Upload } from 'lucide-react'
import { useApp } from '../state/AppProvider'
import { ConfirmModal, FieldLabel, PageTitle, Segmented } from '../components/ui'
import FileAccessCard from '../components/FileAccessCard'
import { useToast } from '../lib/toast'
import { downloadBlob } from '../lib/pdf'
import { useInstallPrompt, useOfflineReady, useOnline } from '../lib/pwa'
import { APP_VERSION } from '../types'
import type { Lang, ThemeMode } from '../types'
import logoUrl from '../assets/logo.png'

function fmtBackup(ts: number) {
  const d = new Date(ts)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function Settings() {
  const { t, lang, setLang, theme, setTheme, settings, setSettings, exportData, importData, resetAll, lastBackup } = useApp()
  const toast = useToast()
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const online = useOnline()
  const offlineReady = useOfflineReady()
  const { available, promptInstall } = useInstallPrompt()

  const doExport = () => {
    const stamp = new Date().toISOString().slice(0, 10)
    downloadBlob(new Blob([exportData()], { type: 'application/json' }), `KGBV_MaangPatra_Backup_${stamp}.json`)
    toast.push(t('toast_exported'))
  }

  const doImport = (f: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const ok = importData(String(reader.result ?? ''))
      toast.push(ok ? t('toast_imported') : t('toast_import_bad'), ok ? 'ok' : 'danger')
    }
    reader.readAsText(f)
  }

  const onInstallClick = async () => {
    const ok = await promptInstall()
    if (!ok) toast.push(t('install_ios_hint'), 'info')
  }

  const set = (k: keyof typeof settings) => (e: { target: { value: string } }) => setSettings({ [k]: e.target.value })

  return (
    <div>
      <PageTitle chip={t('settings_chip')} title={t('settings_title')} />

      <div className="grid lg:grid-cols-2 gap-5 max-w-4xl">
        {/* language + theme */}
        <div className="nb-card p-4 sm:p-5 flex flex-col gap-5 min-w-0">
          <div>
            <FieldLabel>{t('s_language')}</FieldLabel>
            <Segmented<Lang>
              value={lang}
              onChange={setLang}
              ariaLabel={t('language')}
              opts={[
                { value: 'hi', label: 'हिंदी' },
                { value: 'en', label: 'English' },
              ]}
            />
          </div>
          <div>
            <FieldLabel>{t('s_theme')}</FieldLabel>
            <Segmented<ThemeMode>
              value={theme}
              onChange={setTheme}
              ariaLabel={t('theme')}
              opts={[
                { value: 'light', label: t('theme_light') },
                { value: 'dark', label: t('theme_dark') },
                { value: 'system', label: t('theme_system') },
              ]}
            />
          </div>
        </div>

        {/* school details */}
        <div className="nb-card p-4 sm:p-5 min-w-0">
          <FieldLabel>{t('s_profile')}</FieldLabel>
          <div className="grid sm:grid-cols-2 gap-3 mt-1">
            <div className="sm:col-span-2">
              <FieldLabel>{t('s_warden')}</FieldLabel>
              <input className="nb-input font-hindi" aria-label={t('s_warden')} value={settings.wardenName} onChange={set('wardenName')} />
            </div>
            <div>
              <FieldLabel>{t('s_desig')}</FieldLabel>
              <input className="nb-input font-hindi" aria-label={t('s_desig')} value={settings.designation} onChange={set('designation')} />
            </div>
            <div>
              <FieldLabel>{t('s_session')}</FieldLabel>
              <input className="nb-input font-mono" aria-label={t('s_session')} value={settings.session} onChange={set('session')} />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel>{t('s_school')}</FieldLabel>
              <input className="nb-input font-hindi" aria-label={t('s_school')} value={settings.schoolName} onChange={set('schoolName')} />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel>{t('s_location')}</FieldLabel>
              <input className="nb-input font-hindi" aria-label={t('s_location')} value={settings.location} onChange={set('location')} />
            </div>
          </div>
        </div>

        {/* backup */}
        <div className="nb-card p-4 sm:p-5 min-w-0">
          <FieldLabel>{t('s_data')}</FieldLabel>
          <div className="flex flex-col gap-3 mt-1">
            <button className="nb-btn-yellow font-hindi w-full" onClick={doExport}>
              <Download size={18} strokeWidth={2.5} />
              {t('s_export')}
            </button>
            <button className="nb-btn-grape font-hindi w-full" onClick={() => fileRef.current?.click()}>
              <Upload size={18} strokeWidth={2.5} />
              {t('s_import')}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-label={t('s_import')}
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) doImport(f)
                e.target.value = ''
              }}
            />
            <button className="nb-btn-coral font-hindi w-full" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={18} strokeWidth={2.5} />
              {t('s_reset')}
            </button>
            <p className="font-mono text-xs opacity-70 text-center">
              {t('backup_last')}: {lastBackup ? fmtBackup(lastBackup) : t('never')}
            </p>
          </div>
        </div>

        {/* optional: save every PDF + history.json into a real folder */}
        <FileAccessCard />

        {/* about + install + offline */}
        <div className="nb-card p-4 sm:p-5 min-w-0">
          <FieldLabel>{t('s_about')}</FieldLabel>
          <div className="flex items-center gap-3 mt-1">
            <img src={logoUrl} alt={t('app_name')} className="w-14 h-14 rounded-xl border-2 border-line" />
            <div>
              <div className="font-hindi text-xl">{t('app_name')}</div>
              <div className="font-mono text-xs opacity-70">
                {t('version')} {APP_VERSION} · {t('made_by')}
              </div>
              <div className="mt-1">
                <span className={`nb-chip ${!online ? 'bg-coral' : offlineReady ? 'bg-teal' : ''}`}>
                  {t('s_offline_now', { status: online ? t('online') : t('offline') })}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <FieldLabel>{t('s_install_title')}</FieldLabel>
            <button className="nb-btn-yellow font-hindi w-full" onClick={onInstallClick}>
              <Download size={18} strokeWidth={2.5} />
              {t('install_app')}
            </button>
            <p className="font-hindi text-base leading-relaxed mt-2 opacity-80">{t('s_install_android')}</p>
            <p className="font-hindi text-base leading-relaxed opacity-80">{t('s_install_ios')}</p>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmReset}
        title={t('reset_confirm_t')}
        message={t('reset_confirm_m')}
        confirmLabel={t('confirm')}
        cancelLabel={t('cancel')}
        onConfirm={() => {
          resetAll()
          setConfirmReset(false)
          toast.push(t('toast_reset'), 'danger')
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  )
}
