import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import BeatLoader from 'react-spinners/BeatLoader'
import ReactTooltip from 'react-tooltip'
import { trackChangeLogOpen } from 'src/lib/analytics'
import { getAppVersion } from 'src/utils/Os'
import { getSafeHttpUrl } from 'src/utils/UrlUtils'
import { formatTimeAgo } from 'src/utils/formatTimeAgo'
import { useGetVersions } from '../api/getVersions'
import { useChangelogStore } from '../stores/changelog'
import { isVersionLowerOrEqual } from '../utils/semver'

const ChangelogMarkdown = lazy(() => import('./ChangelogMarkdown'))

export const Changelog = () => {
  const tooltipId = 'tl-1'
  const [tooltipShown, setTooltipShown] = useState(false)
  const {
    isLoading,
    isError,
    data: versions,
  } = useGetVersions({
    config: {
      enabled: tooltipShown,
      select: (data) => {
        const currentVersion = getAppVersion()
        if (!currentVersion) return data
        return data.filter((item) => isVersionLowerOrEqual(item.name, currentVersion))
      },
    },
  })

  const { lastReadVersion, markVersionAsRead } = useChangelogStore()

  const isChangelogRead = (): boolean => {
    return lastReadVersion === getAppVersion()
  }

  useEffect(() => {
    const currentVersion = getAppVersion()
    if (tooltipShown) {
      trackChangeLogOpen()

      if (currentVersion) {
        markVersionAsRead(currentVersion)
      }
    }
  }, [tooltipShown, markVersionAsRead])

  const versionsMemo = useMemo(() => {
    return (versions || []).map((item) => {
      return (
        <div key={item.name}>
          <div className="flex items-center justify-between !px-4 !pb-1 !pt-4">
            <a
              href={getSafeHttpUrl(item.html_url) || undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer rounded-full bg-[var(--tooltip-accent-color)] px-2 py-0.5 text-sm font-medium text-on-primary no-underline"
            >
              {item.name}
            </a>
            <span className="text-xs">{formatTimeAgo(new Date(item.published_at))}</span>
          </div>
          <div className="!px-4 text-[110%] leading-[26px] border-b border-[var(--tooltip-divider-color)]">
            <Suspense fallback={null}>
              <ChangelogMarkdown>{item.body}</ChangelogMarkdown>
            </Suspense>
          </div>
        </div>
      )
    })
  }, [versions])
  return (
    <>
      {createPortal(
        <ReactTooltip
          id={tooltipId}
          event="click"
          scrollHide={false}
          textColor="var(--tooltip-text-color)"
          backgroundColor="var(--tooltip-background-color)"
          arrowColor="var(--tooltip-background-color)"
          afterShow={() => {
            setTooltipShown(true)
          }}
          place="bottom"
          className="!pointer-events-auto !w-[360px] !bg-[var(--tooltip-background-color)] !p-0 !text-[var(--tooltip-text-color)] !opacity-100 shadow-[0_4px_10px_var(--tooltip-shadow-color)]"
          globalEventOff="click"
        >
          <div
            className="app-scrollbar max-h-[400px] min-h-60 overflow-x-hidden overflow-y-auto overscroll-contain bg-[var(--tooltip-background-color)]"
            onClick={(event) => event.stopPropagation()}
          >
            {isLoading ? (
              <div className="flex min-h-60 items-center justify-center">
                <BeatLoader color={'#A9B2BD'} loading={isLoading} size={15} />
              </div>
            ) : isError || !versions.length ? (
              <p className="text-center text-sm text-red-500">更新紀錄載入失敗</p>
            ) : (
              versionsMemo
            )}
          </div>
        </ReactTooltip>,
        document.body
      )}

      <button
        aria-label="開啟更新紀錄"
        className="hidden h-8 cursor-pointer items-center gap-1.5 border-0 bg-transparent px-1 text-xs text-current opacity-75 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-current md:inline-flex"
        data-for={tooltipId}
        data-tip
      >
        {getAppVersion()}
        {!isChangelogRead() && <span className="size-1.5 rounded-full bg-current" />}
      </button>
    </>
  )
}
