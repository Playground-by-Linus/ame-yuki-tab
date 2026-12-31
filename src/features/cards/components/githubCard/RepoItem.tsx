import {
  CardItemWithActions,
  CardLink,
  CardMetaContainer,
  CardMetaItem,
  ColoredLanguagesBadge,
  PostMetadata,
} from 'src/components/Elements'

import { VscRepoForked, VscStarFull } from 'react-icons/vsc'
import { dateRanges } from 'src/config'
import { Attributes } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { BaseItemPropsType, Repository } from 'src/types'

function numberWithCommas(x: number | string) {
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const RepoItem = ({
  item,
  selectedTag,
  dateRange = '',
  analyticsTag,
}: BaseItemPropsType<Repository>) => {
  const { listingMode } = useUserPreferences()

  return (
    <CardItemWithActions
      source={analyticsTag}
      hasMetadata={listingMode === 'normal'}
      item={{
        title: `${item.owner}/${item.name}`,
        url: item.url,
        id: item.id.toString(),
      }}
      cardItem={
        <>
          <CardLink
            className="items-center"
            link={item.url}
            analyticsAttributes={{
              [Attributes.POINTS]: item.stars_count,
              [Attributes.TRIGERED_FROM]: 'card',
              [Attributes.TITLE]: item.name,
              [Attributes.LINK]: item.url,
              [Attributes.SOURCE]: analyticsTag,
              [Attributes.LANGUAGE]: selectedTag?.value,
            }}>
            <img
              src={`https://github.com/${item.owner}.png?size=64`}
              className="mr-1.5 inline-block size-4 rounded align-middle"
              alt=""
            />
            {item.owner}/{item.name}
          </CardLink>
          <CardMetaContainer as="p" layout="block" className="mb-1 mt-1 line-clamp-3">
            {item.description}
          </CardMetaContainer>
          {listingMode === 'normal' && (
            <>
              <PostMetadata>
                {numberWithCommas(item.stars_count) && (
                  <CardMetaItem noWrap icon={<VscStarFull />}>
                    {numberWithCommas(item.stars_count)} 星
                  </CardMetaItem>
                )}
                {item.stars_in_range !== undefined && (
                  <CardMetaItem noWrap icon={<VscStarFull />}>
                    {(dateRange && dateRanges.find((d) => d.value === dateRange)?.label) || '今天'}{' '}
                    +{numberWithCommas(item.stars_in_range || 0)}
                  </CardMetaItem>
                )}
                {item.forks_count !== undefined && (
                  <CardMetaItem noWrap icon={<VscRepoForked />}>
                    {numberWithCommas(item.forks_count)} 分支
                  </CardMetaItem>
                )}
              </PostMetadata>
              {item.technology && (
                <CardMetaContainer className="post-tags">
                  <ColoredLanguagesBadge languages={[item.technology]} />
                </CardMetaContainer>
              )}
            </>
          )}
        </>
      }
    />
  )
}

export default RepoItem
