import React from 'react'
import { trackLinkOpen } from 'src/lib/analytics'

import { useUserPreferences } from 'src/stores/preferences'
import { getSafeHttpUrl } from 'src/utils/UrlUtils'

type ClickableItemProps = {
  link: string
  className?: string
  children: React.ReactNode
  analyticsAttributes: {
    [key: string]: string | number | undefined
  }
}
export const ClickableItem = ({
  link,
  className,
  children,
  analyticsAttributes,
}: ClickableItemProps) => {
  const { openLinksNewTab } = useUserPreferences()
  const safeLink = getSafeHttpUrl(link)

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()

    trackLinkOpen(analyticsAttributes)

    if (!safeLink) {
      return
    }

    const target = openLinksNewTab ? '_blank' : '_self'
    window.open(safeLink, target, target === '_blank' ? 'noopener,noreferrer' : undefined)
  }

  return (
    <a href={safeLink || undefined} className={className} onClick={handleClick}>
      {children}
    </a>
  )
}
