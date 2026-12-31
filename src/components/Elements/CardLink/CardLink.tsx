import React from 'react'
import { ClickableItem } from '../ClickableItem'

type CardLinkProps = {
  link: string
  children: React.ReactNode
  className?: string
  analyticsAttributes: {
    [key: string]: string | number | undefined
  }
}
export const CardLink = ({
  link,
  children,
  className = '',
  analyticsAttributes,
}: CardLinkProps) => {
  return (
    <ClickableItem
      link={link}
      className={
        'feed-title flex text-[15px] leading-[1.65] text-text-primary no-underline transition-colors duration-150 group-hover/card-row:text-primary [text-wrap:pretty]' +
        (className ? ` ${className}` : '')
      }
      analyticsAttributes={analyticsAttributes}>
      {children}
    </ClickableItem>
  )
}
