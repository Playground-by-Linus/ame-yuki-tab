import { useMemo } from 'react'
import { BiCommentDetail } from 'react-icons/bi'
import { BsArrowReturnRight } from 'react-icons/bs'
import { MdAccessTime } from 'react-icons/md'
import { VscTriangleUp } from 'react-icons/vsc'
import {
  CardItemWithActions,
  CardCompactCounter,
  CardLink,
  PostMetadata,
  CardMetaItem,
  ClickableItem,
} from 'src/components/Elements'
import { Attributes } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { Article, BaseItemPropsType } from 'src/types'
import { formatTimeAgo } from 'src/utils/formatTimeAgo'

const ArticleItem = ({ item, analyticsTag }: BaseItemPropsType<Article>) => {
  const { listingMode } = useUserPreferences()

  const subReddit = useMemo(() => {
    const parts = item.url.split('/')
    const rIndex = parts.findIndex((part) => part.toLowerCase() === 'r')
    if (rIndex !== -1 && parts.length > rIndex + 1) {
      return parts[rIndex + 1]
    }
    return null
  }, [item.url])

  return (
    <CardItemWithActions
      source={analyticsTag}
      item={item}
      cardItem={
        <>
          <CardLink
            link={item.url}
            analyticsAttributes={{
              [Attributes.POINTS]: item.points_count,
              [Attributes.TRIGERED_FROM]: 'card',
              [Attributes.TITLE]: item.title,
              [Attributes.LINK]: item.url,
              [Attributes.SOURCE]: analyticsTag,
            }}>
            {listingMode === 'compact' && (
              <CardCompactCounter
                icon={<VscTriangleUp color="#fa481d" />}
                value={item.points_count}
              />
            )}

            <div>{item.title}</div>
          </CardLink>

          <PostMetadata>
            {listingMode === 'normal' && (
              <>
                <CardMetaItem noWrap icon={<VscTriangleUp color="#fa481d" />}>
                  {item.points_count} 票
                </CardMetaItem>
                <CardMetaItem noWrap icon={<MdAccessTime />}>
                  {formatTimeAgo(new Date(item.published_at))}
                </CardMetaItem>
                <ClickableItem
                  link={item.canonical_url || item.url}
                  className="mb-1 mr-4 whitespace-nowrap text-xs text-text-secondary no-underline"
                  analyticsAttributes={{
                    [Attributes.POINTS]: item.points_count,
                    [Attributes.TRIGERED_FROM]: 'card',
                    [Attributes.TITLE]: `${item.title} comments`,
                    [Attributes.LINK]: item.canonical_url,
                    [Attributes.SOURCE]: analyticsTag,
                  }}>
                  <BiCommentDetail className="mr-1.5 inline-block align-[-0.125em]" />{' '}
                  {item.comments_count} 則留言
                </ClickableItem>
                {subReddit && (
                  <CardMetaItem
                    noWrap
                    icon={<BsArrowReturnRight />}>{`r/${subReddit}`}</CardMetaItem>
                )}
              </>
            )}
          </PostMetadata>
        </>
      }
    />
  )
}

export default ArticleItem
