import { useEffect, useState } from 'react'
import { FolderCheck, FolderOpen, FolderSync } from 'lucide-react'
import { useApp } from '../state/AppProvider'
import { getFsState, onFsChange, pickFolder, regrantFolder } from '../lib/fs'
import { useToast } from '../lib/toast'

/**
 * "फ़ाइल एक्सेस दें / Allow file access" card, shown on the History page and
 * in Settings. Connects a real folder via the File System Access API when
 * available; otherwise explains that the app keeps its own offline copy.
 */
export default function FileAccessCard() {
  const { t } = useApp()
  const toast = useToast()
  const [st, setSt] = useState(getFsState())
  const [busy, setBusy] = useState(false)

  useEffect(() => onFsChange(() => setSt(getFsState())), [])

  if (!st.supported) {
    return (
      <div className="nb-card p-4 sm:p-5 min-w-0 flex items-start gap-3">
        <FolderSync size={24} strokeWidth={2.5} className="shrink-0 mt-1" aria-hidden="true" />
        <div className="min-w-0">
          <h3 className="font-hindi text-lg leading-snug">{t('fs_card_title')}</h3>
          <p className="font-hindi text-sm leading-relaxed mt-1 opacity-80">{t('fs_unsupported')}</p>
        </div>
      </div>
    )
  }

  const connect = async () => {
    setBusy(true)
    const ok = await pickFolder()
    setBusy(false)
    toast.push(ok ? t('fs_connected') : t('fs_regrant_fail'), ok ? 'ok' : 'danger')
  }

  const regrant = async () => {
    setBusy(true)
    const ok = await regrantFolder()
    setBusy(false)
    toast.push(ok ? t('fs_connected') : t('fs_regrant_fail'), ok ? 'ok' : 'danger')
  }

  if (st.ready) {
    return (
      <div className="nb-card p-4 sm:p-5 min-w-0 bg-teal flex items-center gap-3">
        <FolderCheck size={26} strokeWidth={2.5} className="shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h3 className="font-hindi text-lg leading-snug text-black">{t('fs_connected')}</h3>
          <p className="font-mono text-xs mt-0.5 text-black/70 truncate">{st.name}</p>
        </div>
        <button className="nb-btn-white font-hindi !text-xs !min-h-[36px] !px-2 shrink-0" onClick={connect} disabled={busy}>
          {t('fs_change')}
        </button>
      </div>
    )
  }

  // a folder was chosen before, but the permission was lost
  if (st.name) {
    return (
      <div className="nb-card p-4 sm:p-5 min-w-0 bg-coral flex items-center gap-3">
        <FolderSync size={26} strokeWidth={2.5} className="shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h3 className="font-hindi text-lg leading-snug text-black">{t('fs_card_title')}</h3>
          <p className="font-mono text-xs mt-0.5 text-black/70 truncate">{st.name}</p>
        </div>
        <button className="nb-btn-black font-hindi !text-sm shrink-0" onClick={regrant} disabled={busy}>
          {t('fs_regrant')}
        </button>
      </div>
    )
  }

  return (
    <div className="nb-card p-4 sm:p-5 min-w-0">
      <div className="flex items-start gap-3">
        <FolderOpen size={24} strokeWidth={2.5} className="shrink-0 mt-1" aria-hidden="true" />
        <div className="min-w-0">
          <h3 className="font-hindi text-lg leading-snug">{t('fs_card_title')}</h3>
          <p className="font-hindi text-sm leading-relaxed mt-1 opacity-80">{t('fs_card_desc')}</p>
        </div>
      </div>
      <button className="nb-btn-yellow font-hindi w-full mt-3" onClick={connect} disabled={busy}>
        <FolderOpen size={18} strokeWidth={2.5} />
        {t('fs_pick')}
      </button>
    </div>
  )
}
