import clsx from 'clsx'
import React, { useEffect, useState } from 'react'
import { AdvBanner } from 'src/features/adv'
import { useAuth } from 'src/features/auth'
import { DesktopBreakpoint } from 'src/providers/DesktopBreakpoint'
import { MobileBreakpoint } from 'src/providers/MobileBreakpoint'
import { useUiStore } from 'src/stores/ui'
import { CardPropsType } from 'src/types'

type RootCardProps = CardPropsType & {
  children: React.ReactNode
  titleComponent?: React.ReactNode
  settingsComponent?: React.ReactNode
}
export const Card = React.forwardRef<HTMLDivElement, RootCardProps>(
  (
    { meta, titleComponent, settingsComponent, className, withAds = false, children, knob },
    ref
  ) => {
    const { label } = meta
    const [canAdsLoad, setCanAdsLoad] = useState(true)
    const { user } = useAuth()
    const dndOverlayVisible = useUiStore((state) => state.dndOverlayVisible)

    useEffect(() => {
      if (!withAds) {
        return
      }
      setCanAdsLoad(!dndOverlayVisible)
    }, [withAds, dndOverlayVisible])

    return (
      <div
        ref={ref}
        className={clsx(
          'card-shell flex snap-start flex-col overflow-hidden px-4 md:px-0',
          className
        )}>
        <MobileBreakpoint>
          {settingsComponent && (
            <div className="fixed right-4 bottom-4 z-[2] flex size-12 items-center justify-center rounded-full border border-transparent bg-primary text-on-primary shadow-lg md:hidden [&_svg]:text-2xl">
              {settingsComponent}
            </div>
          )}
        </MobileBreakpoint>
        <div className="group/card-header relative mb-2 hidden h-14 shrink-0 items-center gap-3 border-b border-card-border text-lg font-bold text-card-header-fg md:flex">
          <div className="flex min-w-0 items-center gap-2 [&>p]:max-w-none">
            {titleComponent || label}
          </div>
          <DesktopBreakpoint>
            <div className="ml-auto flex items-center text-text-secondary opacity-0 transition-opacity duration-150 group-hover/card-header:opacity-100 focus-within:opacity-100">
              {settingsComponent}
              {knob}
            </div>
          </DesktopBreakpoint>
        </div>

        {canAdsLoad && withAds && !user?.isSupporter && (
          <div className="relative snap-start py-3 empty:hidden">
            <AdvBanner />
          </div>
        )}

        <div className="app-scrollbar feed-column flex grow flex-col overflow-x-hidden overflow-y-auto pb-8 pr-2">
          {children}
        </div>
      </div>
    )
  }
)
