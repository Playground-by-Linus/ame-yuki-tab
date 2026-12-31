import { clsx } from 'clsx'
import { useCallback, useEffect, useState } from 'react'
import { FaCrown } from 'react-icons/fa'
import { FiBookmark, FiColumns, FiGrid, FiMenu, FiMoon, FiSettings } from 'react-icons/fi'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import StreakIcon from 'src/assets/icons/fire_icon.svg?react'
import { UserTags } from 'src/components/Elements/UserTags'
import { useAuth } from 'src/features/auth'
import { Changelog } from 'src/features/changelog'
import { useRemoteConfigStore } from 'src/features/remoteConfig'
import { useWindowPanelVisible } from 'src/features/window'
import { trackDNDDisable, trackDisplayTypeChange } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { useUiStore } from 'src/stores/ui'
import { applyThemePreference } from 'src/utils/ThemeUtils'
import { lazyImport } from 'src/utils/lazyImport'
import { Button, CircleButton } from '../Elements'
import { SearchEngineBar } from '../Elements/SearchBar/SearchEngineBar'

const { DonateModal } = lazyImport(() => import('src/features/donate'), 'DonateModal')

export const Header = () => {
  const { user, isConnected, isConnecting } = useAuth()
  const [openDonateModal, setOpenDonateModal] = useState(false)
  const paywall = useRemoteConfigStore((state) => state.paywall)
  const dndOverlayVisible = useUiStore((state) => state.dndOverlayVisible)
  const setSettingsDrawerOpen = useUiStore((state) => state.setSettingsDrawerOpen)
  const { theme, setDNDDuration, isDNDModeActive, layout, setLayout } = useUserPreferences()
  const navigate = useNavigate()
  const location = useLocation()
  const windowPanelVisible = useWindowPanelVisible()

  useEffect(() => applyThemePreference(theme), [theme])

  const onLayoutChange = useCallback(() => {
    const newLayout = layout === 'cards' ? 'grid' : 'cards'
    trackDisplayTypeChange(newLayout)
    setLayout(newLayout)
  }, [layout, setLayout])

  const onSettingsClick = useCallback(() => navigate('/settings/general'), [navigate])

  const onUnpauseClicked = useCallback(() => {
    trackDNDDisable()
    setDNDDuration('never')
  }, [setDNDDuration])

  return (
    <>
      <header className="sticky top-0 z-[1] flex min-h-20 shrink-0 flex-row flex-wrap items-center gap-x-8 gap-y-2 px-4 pt-3 md:px-10">
        <button
          type="button"
          aria-label="開啟選單"
          className="inline-flex size-11 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-xl text-text-primary md:hidden"
          onClick={() => setSettingsDrawerOpen(true)}>
          <FiMenu />
        </button>
        {!windowPanelVisible && (
          <span className="mr-auto inline-flex h-10 items-center gap-2 md:mr-0">
            <Link
              to="/"
              className="text-base font-medium leading-none text-text-primary no-underline">
              Hackertab
            </Link>
            <Changelog />
          </span>
        )}

        {windowPanelVisible ? (
          <UserTags />
        ) : (
          <div
            className={clsx(
              'hidden h-12 items-center transition-[opacity,visibility] duration-300 md:flex md:flex-1',
              dndOverlayVisible && 'invisible opacity-0'
            )}>
            {!dndOverlayVisible && <SearchEngineBar className="md:max-w-xl md:mx-0" />}
          </div>
        )}

        <div className="ml-auto hidden flex-row items-center gap-1 md:inline-flex">
          {isDNDModeActive() && (
            <Button onClick={onUnpauseClicked} className="mr-2">
              <FiMoon />
              結束勿擾
            </Button>
          )}
          <CircleButton
            label={layout === 'cards' ? '改用推薦牆' : '改用分欄'}
            onClick={onLayoutChange}>
            {layout === 'cards' ? <FiGrid /> : <FiColumns />}
          </CircleButton>
          <CircleButton label="書籤" onClick={() => navigate('/settings/bookmarks')}>
            <FiBookmark />
          </CircleButton>
          <CircleButton label="設定" onClick={onSettingsClick}>
            <FiSettings />
          </CircleButton>
          {isConnected && (
            <CircleButton
              label="帳號"
              isLoading={isConnecting}
              className="relative"
              onClick={() => navigate('/settings/general')}>
              <img className="size-8 rounded-full" src={user?.imageURL} alt="個人頭像" />
              <span className="absolute -bottom-1 inline-flex items-center rounded bg-primary px-1 text-[11px] text-on-primary">
                <StreakIcon className="w-3" /> {user?.streak || 1}
              </span>
            </CircleButton>
          )}
          {paywall?.enabled && (
            <Button onClick={() => setOpenDonateModal(true)} className="ml-2">
              <FaCrown />
              {paywall.headerCta}
            </Button>
          )}
        </div>

        {openDonateModal && <DonateModal setModalOpen={setOpenDonateModal} />}
        {!windowPanelVisible && location.pathname === '/' && (
          <div className="hidden w-full md:block">
            <UserTags />
          </div>
        )}
      </header>
    </>
  )
}
