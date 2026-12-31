import { BsMoonFill } from 'react-icons/bs'
import { IoMdSunny } from 'react-icons/io'
import { MdMonitor } from 'react-icons/md'
import { Footer } from 'src/components/Layout'
import { SettingsContentLayout } from 'src/components/Layout/SettingsContentLayout'
import {
  identifyUserLinksInNewTab,
  identifyUserListingMode,
  identifyUserTheme,
  trackListingModeSelect,
  trackTabTarget,
  trackThemeSelect,
} from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { Theme } from 'src/types'
import { SettingsField, SettingsToggle } from '../ui'
import { DeleteAccount } from '../UserSettings/DeleteAccount'
import { UserInfo } from '../UserSettings/UserInfo'
import { CardsNumberSettings } from './CardsNumberSettings'
import { DNDSettings } from './DNDSettings'
import { LayoutSettings } from './LayoutSettings'

const themeOptions: Array<{ value: Theme; label: string; icon: React.ReactNode }> = [
  { value: 'light', label: '雪日（淺色）', icon: <IoMdSunny /> },
  { value: 'dark', label: '雨夜（深色）', icon: <BsMoonFill /> },
  { value: 'system', label: '跟隨系統', icon: <MdMonitor /> },
]

export const GeneralSettings = () => {
  const {
    openLinksNewTab,
    listingMode,
    theme,
    showReadPosts,
    setTheme,
    setListingMode,
    setOpenLinksNewTab,
    setShowReadPosts,
  } = useUserPreferences()

  const onOpenLinksNewTabChange = (checked: boolean) => {
    trackTabTarget(checked)
    identifyUserLinksInNewTab(checked)
    setOpenLinksNewTab(checked)
  }

  const onListingModeChange = (checked: boolean) => {
    const value = checked ? 'compact' : 'normal'
    trackListingModeSelect(value)
    identifyUserListingMode(value)
    setListingMode(value)
  }

  const onThemeChange = (newTheme: Theme) => {
    setTheme(newTheme)
    trackThemeSelect(newTheme)
    identifyUserTheme(newTheme)
  }

  return (
    <SettingsContentLayout title="一般" description="調整版面、外觀和閱讀方式。">
      <div>
        <UserInfo />
        <LayoutSettings />
        <CardsNumberSettings />

        <SettingsField title="外觀">
          <div className="flex flex-wrap gap-2">
            {themeOptions.map((option) => (
              <label
                key={option.value}
                className={
                  theme === option.value
                    ? 'flex cursor-pointer select-none items-center gap-2 rounded-lg border border-primary bg-transparent px-4 py-1.5 text-sm font-medium text-button-fg'
                    : 'flex cursor-pointer select-none items-center gap-2 rounded-lg border border-card-border bg-transparent px-4 py-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary'
                }
              >
                <input
                  className="sr-only"
                  type="radio"
                  name="theme"
                  value={option.value}
                  checked={theme === option.value}
                  onChange={() => onThemeChange(option.value)}
                />
                {option.icon}
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </SettingsField>

        <SettingsField title="在新分頁開啟連結">
          <SettingsToggle
            checked={openLinksNewTab}
            onChange={onOpenLinksNewTabChange}
            ariaLabel="在新分頁開啟連結"
          />
        </SettingsField>

        <SettingsField title="顯示已讀文章">
          <SettingsToggle
            checked={showReadPosts}
            onChange={setShowReadPosts}
            ariaLabel="顯示已讀文章"
          />
        </SettingsField>

        <SettingsField title="精簡列表">
          <SettingsToggle
            checked={listingMode === 'compact'}
            onChange={onListingModeChange}
            ariaLabel="精簡列表"
          />
        </SettingsField>

        <DNDSettings />
        <DeleteAccount />
        <Footer />
      </div>
    </SettingsContentLayout>
  )
}
