import { useEffect, useLayoutEffect } from 'react'
import { DNDLayout } from 'src/components/Layout'
import { setupAnalytics, setupIdentification, trackPageView } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { useUiStore } from 'src/stores/ui'
import { PromptRenderer } from 'src/features/adv/components/PromptRenderer'
import { AppContentLayout } from './components/Layout'
import { lazyImport } from './utils/lazyImport'
const { OnboardingModal } = lazyImport(() => import('src/features/onboarding'), 'OnboardingModal')

export const App = () => {
  const setDndOverlayVisible = useUiStore((state) => state.setDndOverlayVisible)
  const { maxVisibleCards, onboardingCompleted, isDNDModeActive, DNDDuration, setDNDDuration } =
    useUserPreferences()

  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--user-cards-count', maxVisibleCards.toString())
  }, [maxVisibleCards])

  useEffect(() => {
    setupAnalytics()
    setupIdentification()
  }, [])

  useEffect(() => {
    trackPageView('home', isDNDModeActive())
    if (!isDNDModeActive() && DNDDuration !== 'never') {
      setDNDDuration('never')
    }
  }, [DNDDuration, isDNDModeActive, setDNDDuration])

  useLayoutEffect(() => {
    let dndContent = document.querySelector('.DNDContent')
    const intersectionCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        setDndOverlayVisible(entry.isIntersecting)
      })
    }
    let observer = new IntersectionObserver(intersectionCallback, {
      threshold: 0.1,
    })

    if (dndContent) {
      observer.observe(dndContent)
    } else {
      setDndOverlayVisible(false)
    }

    return () => {
      observer.disconnect()
    }
  }, [DNDDuration, setDndOverlayVisible])

  return (
    <>
      {!onboardingCompleted && <OnboardingModal />}
      <div className="flex h-full min-h-0 flex-col overflow-y-scroll [scroll-snap-type:y_mandatory] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:snap-end">
        {isDNDModeActive() && <DNDLayout />}
        <AppContentLayout />
      </div>
      <PromptRenderer />
    </>
  )
}
