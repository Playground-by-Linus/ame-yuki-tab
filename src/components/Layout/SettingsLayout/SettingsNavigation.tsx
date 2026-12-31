import clsx from 'clsx'
import { IoClose } from 'react-icons/io5'
import { NavLink } from 'react-router-dom'
import { useUiStore } from 'src/stores/ui'

export const SettingsNavigation = ({ mobile = false }: { mobile?: boolean }) => {
  const drawerOpen = useUiStore((state) => state.settingsDrawerOpen)
  const setDrawerOpen = useUiStore((state) => state.setSettingsDrawerOpen)
  const navigation = [
    ...(mobile ? [{ name: '首頁', path: '/' }] : []),
    { name: '主題', path: '/settings/topics' },
    { name: '來源', path: '/settings/sources' },
    { name: '書籤', path: '/settings/bookmarks' },
    { name: '搜尋列', path: '/settings/ai-engine' },
    { name: '一般', path: '/settings/general' },
  ]

  return (
    <>
      {mobile && (
        <button
          type="button"
          aria-label="關閉選單"
          className={clsx(
            'fixed inset-0 z-[4] cursor-default border-0 bg-overlay p-0 transition-opacity md:hidden',
            drawerOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          )}
          onClick={() => setDrawerOpen(false)}
        />
      )}
      <nav
        aria-label={mobile ? '主選單' : '設定'}
        inert={mobile && !drawerOpen}
        className={clsx(
          mobile
            ? 'app-scrollbar fixed inset-y-0 left-0 z-[5] flex w-72 flex-col gap-2 overflow-y-auto bg-card-bg p-4 shadow-2xl transition-transform duration-200 md:hidden'
            : 'hidden h-auto w-64 shrink-0 flex-col gap-2.5 overflow-visible bg-transparent pb-10 pr-4 pt-8 md:flex',
          mobile && (drawerOpen ? 'translate-x-0' : '-translate-x-full')
        )}>
        {mobile && (
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xl font-bold text-text-primary">選單</span>
            <button
              type="button"
              aria-label="關閉選單"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-button-bg text-xl text-button-fg"
              onClick={() => setDrawerOpen(false)}>
              <IoClose />
            </button>
          </div>
        )}
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              clsx(
                'box-border min-h-6 whitespace-nowrap px-2.5 py-2 text-lg no-underline md:px-4',
                isActive
                  ? 'border-r-4 border-tabs-active font-bold text-tabs-active'
                  : 'text-tabs-text'
              )
            }>
            {item.name}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
