import { HiCode, HiDocumentText, HiMail, HiPlay } from 'react-icons/hi'
import { MdAccessTime } from 'react-icons/md'
import {
  CardItemWithActions,
  CardLink,
  CardMetaContainer,
  CardMetaItem,
  PostMetadata,
} from 'src/components/Elements'
import { Attributes } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { Article, BaseItemPropsType } from 'src/types'
import { formatTimeAgo } from 'src/utils/formatTimeAgo'
import {
  getNewsletterContentType,
  getNewsletterDigest,
  NewsletterContentType,
} from './newsletterMetadata'

const CONTENT_TYPES: Record<NewsletterContentType, { label: string; icon: React.ReactNode }> = {
  article: { label: '文章', icon: <HiDocumentText /> },
  tool: { label: '工具', icon: <HiCode /> },
  video: { label: '影片', icon: <HiPlay /> },
}

export const NewsletterItem = ({ item, analyticsTag }: BaseItemPropsType<Article>) => {
  const { listingMode } = useUserPreferences()
  const digest = getNewsletterDigest(item.canonical_url)
  const contentType = CONTENT_TYPES[getNewsletterContentType(item.url)]
  const analyticsAttributes = {
    [Attributes.TRIGERED_FROM]: 'card',
    [Attributes.TITLE]: item.title,
    [Attributes.LINK]: item.url,
    [Attributes.SOURCE]: analyticsTag,
  }

  return (
    <CardItemWithActions
      source={analyticsTag}
      item={item}
      cardItem={
        <>
          <CardLink link={item.url} analyticsAttributes={analyticsAttributes}>
            <div>{item.title}</div>
          </CardLink>
          {item.description?.trim() && (
            <CardMetaContainer as="p" layout="block">
              {item.description}
            </CardMetaContainer>
          )}
          <PostMetadata>
            <CardMetaItem noWrap icon={contentType.icon}>
              {contentType.label}
            </CardMetaItem>
            {digest?.number && (
              <CardMetaItem noWrap icon={<HiMail />}>
                {`第 ${digest.number} 期`}
              </CardMetaItem>
            )}
            {listingMode === 'normal' && (
              <CardMetaItem
                noWrap
                title={new Date(item.published_at).toUTCString()}
                icon={<MdAccessTime />}
              >
                {formatTimeAgo(new Date(item.published_at))}
              </CardMetaItem>
            )}
          </PostMetadata>
        </>
      }
    />
  )
}
