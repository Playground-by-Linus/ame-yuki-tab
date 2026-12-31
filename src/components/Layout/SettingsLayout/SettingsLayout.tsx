import React from 'react'
import { Outlet } from 'react-router-dom'
import { SettingsNavigation } from './SettingsNavigation'

export const SettingsLayout = () => {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="box-border flex min-h-0 flex-1 flex-col md:flex-row md:px-10 md:pb-5">
        <SettingsNavigation />
        <div className="h-full min-h-0 w-full min-w-0 md:flex-1">
          <React.Suspense fallback={<></>}>
            <Outlet />
          </React.Suspense>
        </div>
      </div>
    </div>
  )
}
