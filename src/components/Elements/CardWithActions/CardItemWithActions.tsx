import clsx from 'clsx'
import { useCallback, useEffect, useState } from 'react'
import { BiBookmarkMinus, BiBookmarkPlus, BiCheckDouble, BiCopy, BiX } from 'react-icons/bi'
import {
  Attributes,
  trackLinkBookmark,
  trackLinkUnBookmark,
  trackLinkCopy,
  trackMarkAsRead,
} from 'src/lib/analytics'
import { useBookmarks } from 'src/stores/bookmarks'
import { useReadPosts } from 'src/stores/readPosts'
import { getSafeHttpUrl } from 'src/utils/UrlUtils'
import { showToast } from '../Toast'
import { twMerge } from 'tailwind-merge'
import { useShallow } from 'zustand/shallow'
import { PostMetadata } from '../CardMeta'
import { PostActionsContext } from './PostActionsContext'

export const POST_ACTION_BUTTON_CLASS =
  'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-none border-0 bg-transparent p-0 text-lg text-card-action-fg transition-colors duration-150 hover:bg-card-focus hover:text-text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:size-8'

type CardItemWithActionsProps = {
  item: {
    title: string
    url: string
    id: string
  }
  showBookmarkAction?: boolean
  source: string
  cardItem: React.ReactNode
  customActions?: Array<{
    label: string
    /** A render callback can keep the toolbar visible while a portaled overlay is open. */
    Component:
      | React.ReactNode
      | ((props: { onOpenChange: (open: boolean) => void }) => React.ReactNode)
  }>
  sourceType?: 'rss' | 'supported'
  containerClassName?: string
  /** Set false when cardItem has no PostMetadata row (e.g. compact mode). */
  hasMetadata?: boolean
}

export const CardItemWithActions = ({
  cardItem,
  item,
  source,
  showBookmarkAction = true,
  customActions,
  sourceType = 'supported',
  containerClassName,
  hasMetadata = true,
}: CardItemWithActionsProps) => {
  const [touchOpen, setTouchOpen] = useState(false)
  // Portaled menus are not descendants for CSS hover/focus selectors.
  const [actionMenuOpen, setActionMenuOpen] = useState(false)

  const { bookmarkPost, unbookmarkPost, userBookmarks } = useBookmarks()
  const { isRead, markAsRead, markAsUnread } = useReadPosts(
    useShallow((state) => ({
      markAsRead: state.markAsRead,
      markAsUnread: state.markAsUnread,
      isRead: state.readPostIds.includes(item.id),
    }))
  )
  const [isBookmarked, setIsBookmarked] = useState(
    userBookmarks.some((bm) => bm.source === source && bm.url === item.url)
  )

  const onMarkAsReadClicked = useCallback(() => {
    if (isRead) {
      markAsUnread(item.id)
    } else {
      markAsRead(item.id)
    }

    if (!isRead) {
      const analyticsAttrs = {
        [Attributes.TRIGERED_FROM]: 'card',
        [Attributes.TITLE]: item.title,
        [Attributes.LINK]: item.url,
        [Attributes.SOURCE]: source,
      }
      trackMarkAsRead(analyticsAttrs)
    }
  }, [isRead, item, markAsRead, markAsUnread, source])

  const onBookmarkClicked = useCallback(() => {
    const itemToBookmark = {
      title: item.title,
      url: item.url,
      source,
      sourceType: sourceType ?? 'rss',
    }
    if (isBookmarked) {
      unbookmarkPost(itemToBookmark)
    } else {
      bookmarkPost(itemToBookmark)
    }
    setIsBookmarked(!isBookmarked)
    const analyticsAttrs = {
      [Attributes.TRIGERED_FROM]: 'card',
      [Attributes.TITLE]: item.title,
      [Attributes.LINK]: item.url,
      [Attributes.SOURCE]: source,
    }
    if (isBookmarked) {
      trackLinkUnBookmark(analyticsAttrs)
    } else {
      trackLinkBookmark(analyticsAttrs)
    }
  }, [isBookmarked, item, source, sourceType, bookmarkPost, unbookmarkPost])

  useEffect(() => {
    setIsBookmarked(userBookmarks.some((bm) => bm.source === source && bm.url === item.url))
  }, [userBookmarks, source, item])

  const onCopyClicked = useCallback(async () => {
    const link = getSafeHttpUrl(item.url)
    if (!link) {
      showToast('這個連結無法複製', { variant: 'error' })
      return
    }

    try {
      await navigator.clipboard.writeText(link)
    } catch {
      showToast('連結沒有複製成功，請再試一次', { variant: 'error' })
      return
    }

    trackLinkCopy({ title: item.title, link, source })
    showToast('已複製連結', { variant: 'success' })
  }, [item.title, item.url, source])
  const toolbar = (
    <div
      role="group"
      aria-label="文章操作"
      className="pointer-events-auto relative z-10 inline-flex w-max max-w-full min-w-0 items-center overflow-hidden rounded-lg border border-card-border bg-card-bg">
      <div className="app-scrollbar flex min-w-0 flex-1 items-center overflow-x-auto">
        {customActions?.map((action) => (
          <div key={action.label} className="shrink-0" title={action.label}>
            {typeof action.Component === 'function'
              ? action.Component({ onOpenChange: setActionMenuOpen })
              : action.Component}
          </div>
        ))}
        {showBookmarkAction && (
          <button
            type="button"
            className={twMerge(
              POST_ACTION_BUTTON_CLASS,
              isBookmarked && 'bg-card-action-active-bg text-card-action-active-fg'
            )}
            onClick={onBookmarkClicked}
            title={isBookmarked ? '移除書籤' : '加入書籤'}
            aria-label={isBookmarked ? '移除書籤' : '加入書籤'}
            aria-pressed={isBookmarked}>
            {isBookmarked ? <BiBookmarkMinus /> : <BiBookmarkPlus />}
          </button>
        )}
        <button
          type="button"
          className={twMerge(
            POST_ACTION_BUTTON_CLASS,
            isRead && 'bg-card-action-active-bg text-card-action-active-fg'
          )}
          onClick={onMarkAsReadClicked}
          title={isRead ? '標為未讀' : '標為已讀'}
          aria-label={isRead ? '標為未讀' : '標為已讀'}
          aria-pressed={isRead}>
          <BiCheckDouble />
        </button>
        <button
          type="button"
          className={POST_ACTION_BUTTON_CLASS}
          onClick={onCopyClicked}
          title="複製連結"
          aria-label="複製連結">
          <BiCopy />
        </button>
      </div>
      <button
        type="button"
        className={clsx(
          POST_ACTION_BUTTON_CLASS,
          '[@media(hover:hover)_and_(pointer:fine)]:hidden'
        )}
        onClick={() => setTouchOpen(false)}
        title="顯示文章資訊"
        aria-label="顯示文章資訊">
        <BiX />
      </button>
    </div>
  )
  return (
    <div
      key={item.id}
      data-feed-row
      data-actions-open={touchOpen || actionMenuOpen || undefined}
      className={twMerge(
        'group/card-row relative cursor-pointer pb-3 pt-4',
        isRead && 'opacity-45',
        containerClassName ? clsx(containerClassName) : ''
      )}>
      <PostActionsContext.Provider value={{ toolbar, setTouchOpen }}>
        {cardItem}
        {!hasMetadata && (
          <div className="[@media(hover:hover)_and_(pointer:fine)]:invisible [@media(hover:hover)_and_(pointer:fine)]:absolute [@media(hover:hover)_and_(pointer:fine)]:right-4 [@media(hover:hover)_and_(pointer:fine)]:bottom-2 [@media(hover:hover)_and_(pointer:fine)]:max-w-[calc(100%_-_2rem)] [@media(hover:hover)_and_(pointer:fine)]:rounded [@media(hover:hover)_and_(pointer:fine)]:group-hover/card-row:visible [@media(hover:hover)_and_(pointer:fine)]:group-focus-within/card-row:visible [@media(hover:hover)_and_(pointer:fine)]:group-data-[actions-open=true]/card-row:visible [@media(hover:hover)_and_(pointer:fine)]:[&>.post-metadata]:mt-0">
            <PostMetadata />
          </div>
        )}
      </PostActionsContext.Provider>
    </div>
  )
}
