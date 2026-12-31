import React, { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import BeatLoader from 'react-spinners/BeatLoader'
import { AdInitializer, StickyBanner } from 'src/features/adv'
import { AuthModal, useAuth } from 'src/features/auth'
import { usePostStreak } from 'src/features/hits'
import { identifyUserStreak } from 'src/lib/analytics'
import { WindowPanel, useWindowPanelVisible } from 'src/features/window'
import { AuthProvider } from 'src/providers/AuthProvider'
import { Header } from './Header'
import { SettingsNavigation } from './SettingsLayout/SettingsNavigation'

export const AppLayout = () => {
  const { isAuthModalOpen, setStreak, shouldIcrementStreak } = useAuth()
  const postStreakMutation = usePostStreak()
  const windowPanelVisible = useWindowPanelVisible()

  useEffect(() => {
    if (shouldIcrementStreak()) {
      postStreakMutation.mutateAsync(undefined).then((data) => {
        setStreak(data.streak)
        identifyUserStreak(data.streak)
      })
    }
  }, [])

  return (
    <AuthProvider>
      <div className="flex h-screen flex-col overflow-hidden">
        <StickyBanner />
        <AdInitializer />
        <div className="flex min-h-0 w-full flex-1 text-text-primary">
          {windowPanelVisible && <WindowPanel />}
          <div className="flex min-w-0 flex-1 flex-col">
            <Header />
            <SettingsNavigation mobile />
            <AuthModal showAuth={isAuthModalOpen} />
            <div className="min-h-0 flex-1">
              <React.Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center">
                    <BeatLoader color={'#A9B2BD'} loading={true} size={15} />
                  </div>
                }
              >
                <Outlet />
              </React.Suspense>
            </div>
          </div>
        </div>
      </div>
    </AuthProvider>
  )
}
