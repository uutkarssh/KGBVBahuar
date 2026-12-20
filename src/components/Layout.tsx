import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Archive,
  CheckSquare,
  Download,
  FileText,
  Home,
  Monitor,
  Moon,
  Search,
  Settings as SettingsIcon,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useApp } from '../state/AppProvider'
import { useInstallPrompt, useOfflineReady, useOnline } from '../lib/pwa'
import { useToast } from '../lib/toast'
import { countSelected } from '../types'
import type { ThemeMode } from '../types'
import logoUrl from '../assets/logo.png'

function Decorations() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-pink" />
      <div className="absolute top-[38%] -left-28 w-64 h-64 bg-grape rotate-12 rounded-3xl" />
      <div className="absolute -bottom-10 right-[12%] w-40 h-40 bg-mustard rounded-2xl -rotate-6" />
      <div className="absolute top-[12%] left-[42%] w-14 h-14 bg-coral rounded-xl rotate-12 hidden sm:block" />
      <div className="absolute bottom-[28%] right-[4%] w-20 h-20 border-3 border-line rounded-full hidden md:block" />
    </div>
  )
}

const NAV = [
  { to: '/', key: 'nav_home', icon: Home },
  { to: '/checklist', key: 'nav_checklist', icon: CheckSquare },
  { to: '/review', key: 'nav_review', icon: FileText },
  { to: '/history', key: 'nav_history', icon: Archive },
  { to: '/settings', key: 'nav_settings', icon: SettingsIcon },
]

const THEME_ORDER: ThemeMode[] = ['light', 'dark', 'system']
const THEME_ICON = { light: Sun, dark: Moon, system: Monitor } as const

export default function Layout({ children }: { children: ReactNode }) {
  const { t, lang, setLang, theme, setTheme, draft } = useApp()
  const online = useOnline()
  const offlineReady = useOfflineReady()
  const { available, promptInstall } = useInstallPrompt()
  const toast = useToast()
  const [installHint, setInstallHint] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setQuery('')
  }, [location.pathname])

  const selectedCount = countSelected(draft)

  // E: floating button lives on Home and Checklist only
  const showFloat = location.pathname === '/' || location.pathname === '/checklist'

  const onInstallClick = async () => {
    const ok = await promptInstall()
    if (!ok) setInstallHint(true)
  }

  const doSearch = () => {
    navigate('/checklist')
    window.dispatchEvent(new CustomEvent('kgbv:search', { detail: query }))
  }

  const onFloatClick = () => {
    if (selectedCount === 0) {
      toast.push(t('toast_none_selected'), 'info')
      return
    }
    navigate('/review')
  }

  // C: single icon button cycling light → dark → system
  const CycleIcon = THEME_ICON[theme]
  const nextTheme = THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % 3]
  const themeTitleKey = theme === 'light' ? 'theme_light' : theme === 'dark' ? 'theme_dark' : 'theme_system'
  const nextThemeTitleKey = nextTheme === 'light' ? 'theme_light' : nextTheme === 'dark' ? 'theme_dark' : 'theme_system'

  return (
    <div id="app-shell" className="min-h-screen flex relative">
      <Decorations />

      {/* ------- desktop sidebar ------- */}
      <aside className="hidden lg:flex flex-col w-[260px] shrink-0 p-4 gap-4 sticky top-0 h-screen z-10">
        <div className="bg-mustard border-3 border-line rounded-2xl p-3 flex items-center gap-3" style={{ boxShadow: '6px 6px 0 var(--c-line)' }}>
          <img src={logoUrl} alt={t('app_name')} className="w-12 h-12 rounded-xl border-2 border-line" />
          <div className="leading-tight">
            <div className="font-hindi text-lg text-black">{t('app_name')}</div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-black/70">{t('app_sub')}</div>
          </div>
        </div>

        <nav className="flex flex-col gap-2 mt-2" aria-label={t('app_name')}>
          {NAV.map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 border-3 border-line rounded-xl px-4 min-h-[48px] font-hindi text-lg transition-transform active:translate-x-[3px] ${
                  isActive ? 'bg-black text-white dark:bg-[#FFF8EC] dark:text-[#14110F]' : 'bg-card'
                }`
              }
              style={{ boxShadow: '4px 4px 0 var(--c-line)' }}
            >
              <Icon size={22} strokeWidth={2.5} />
              {t(key)}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-2">
          <span className={`nb-chip justify-center ${online ? 'bg-lime text-black' : 'bg-coral text-black'}`}>
            {online ? <Wifi size={14} strokeWidth={2.5} /> : <WifiOff size={14} strokeWidth={2.5} />}
            {online ? t('online') : t('offline')}
          </span>
          <span className="font-mono text-[10px] text-center opacity-60 uppercase tracking-widest">v1.0.0 · KGBV Mirzapur</span>
        </div>
      </aside>

      {/* ------- main column ------- */}
      <div className="flex-1 min-w-0 flex flex-col z-10">
        {/* C: sticky header — one non-wrapping row on mobile:
            logo · offline dot · HI/EN · theme cycle · install */}
        <header className="sticky top-0 z-40 bg-bg border-b-3 border-line px-4 h-16 flex items-center">
          <div className="flex items-center gap-2 sm:gap-3 max-w-6xl mx-auto w-full flex-nowrap">
            <img src={logoUrl} alt="" className="lg:hidden w-10 h-10 rounded-lg border-2 border-line shrink-0" />

            <div className="hidden lg:flex flex-1 max-w-md">
              <div className="relative w-full">
                <Search size={18} strokeWidth={2.5} className="absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  className="nb-input pl-10"
                  placeholder={t('search_items')}
                  aria-label={t('search')}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && doSearch()}
                />
              </div>
            </div>

            {/* offline badge: small dot on mobile, full text from sm up */}
            <span
              className={`nb-chip shrink-0 ${!online ? 'bg-coral text-black' : offlineReady ? 'bg-teal text-black' : ''}`}
              title={online ? t('offline_ready') : t('offline_mode')}
            >
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full border-2 border-line sm:hidden ${
                  !online ? 'bg-[#7f1d1d]' : offlineReady ? 'bg-[#15803d]' : 'bg-mustard'
                }`}
              />
              <span className="hidden sm:inline">{online ? t('offline_ready') : t('offline_mode')}</span>
            </span>

            <div className="nb-seg shrink-0" role="radiogroup" aria-label={t('language')}>
              <button
                role="radio"
                aria-checked={lang === 'hi'}
                className={`${lang === 'hi' ? 'on' : ''} min-h-[40px] min-w-[38px] px-2 sm:min-h-[44px] sm:min-w-[44px] sm:px-3`}
                onClick={() => setLang('hi')}
              >
                हिं
              </button>
              <button
                role="radio"
                aria-checked={lang === 'en'}
                className={`${lang === 'en' ? 'on' : ''} min-h-[40px] min-w-[38px] px-2 sm:min-h-[44px] sm:min-w-[44px] sm:px-3`}
                onClick={() => setLang('en')}
              >
                EN
              </button>
            </div>

            {/* mobile: one button cycling light → dark → system */}
            <button
              className="nb-btn-white shrink-0 !min-h-[40px] !min-w-[40px] !px-0 sm:hidden"
              onClick={() => setTheme(nextTheme)}
              title={`${t('theme')}: ${t(themeTitleKey)} → ${t(nextThemeTitleKey)}`}
              aria-label={`${t('theme')}: ${t(themeTitleKey)}`}
            >
              <CycleIcon size={18} strokeWidth={2.5} />
            </button>

            {/* sm and up: explicit three-way switch */}
            <div className="nb-seg shrink-0 hidden sm:inline-flex" role="radiogroup" aria-label={t('theme')}>
              {(
                [
                  ['light', Sun],
                  ['dark', Moon],
                  ['system', Monitor],
                ] as const
              ).map(([mode, Icon]) => (
                <button
                  key={mode}
                  role="radio"
                  aria-checked={theme === mode}
                  title={t(mode === 'light' ? 'theme_light' : mode === 'dark' ? 'theme_dark' : 'theme_system')}
                  className={theme === mode ? 'on' : ''}
                  onClick={() => setTheme(mode as ThemeMode)}
                >
                  <Icon size={16} strokeWidth={2.5} />
                </button>
              ))}
            </div>

            <button className="nb-btn-yellow shrink-0 !px-3" onClick={onInstallClick} aria-label={t('install_app')}>
              <Download size={18} strokeWidth={2.5} />
              <span className="hidden sm:inline font-hindi">{t('install_app')}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 lg:px-6 pt-5 sm:pt-7 max-w-6xl w-full mx-auto !pb-[calc(64px+env(safe-area-inset-bottom)+96px)] lg:!pb-7">
          {children}
        </main>

        {/* E: floating Make-PDF button — Home + Checklist only, above the tab bar */}
        {showFloat && (
          <div
            className="fixed z-40 left-0 right-0 lg:hidden flex justify-center pointer-events-none"
            style={{ bottom: 'calc(64px + env(safe-area-inset-bottom) + 12px)' }}
          >
            <button
              type="button"
              className="nb-btn-yellow font-hindi !text-lg pointer-events-auto"
              style={{ width: 'min(92%, 420px)', height: 52 }}
              onClick={onFloatClick}
            >
              <FileText size={20} strokeWidth={2.5} />
              {location.pathname === '/checklist' ? `${t('float_pdf')} (${selectedCount})` : t('float_pdf')}
            </button>
          </div>
        )}

        {/* D: mobile bottom tabs — fixed, 5 equal grid columns, safe-area aware */}
        <nav className="nb-tabbar" aria-label={t('app_name')}>
          {NAV.map(({ to, key, icon: Icon }) => {
            const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)
            return (
              <NavLink key={to} to={to} end={to === '/'} className={`nb-tab ${active ? 'on' : ''}`} aria-label={t(key)}>
                <Icon size={22} strokeWidth={2.5} />
                <span className="nb-tab-label">{t(key)}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* install hint modal */}
      {installHint && (
        <div className="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={t('install_app')}>
          <div className="nb-card-lg p-5 w-full max-w-md relative">
            <h2 className="font-hindi text-2xl mb-3">{t('install_app')}</h2>
            <p className="font-hindi text-base leading-relaxed mb-2">{t('s_install_android')}</p>
            <p className="font-hindi text-base leading-relaxed mb-5">{t('install_ios_hint')}</p>
            <button className="nb-btn-black w-full" onClick={() => setInstallHint(false)}>
              {t('close')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
