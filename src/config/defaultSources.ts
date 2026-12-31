import { SelectedCard, SupportedCardType } from 'src/types'

const createRssSource = (
  value: string,
  label: string,
  link: string,
  feedUrl: string
): SupportedCardType => ({ value, label, link, feedUrl, analyticsTag: value, type: 'rss' })

/** 個人版內建的 RSS 來源。 */
export const DEFAULT_RSS_SOURCES: SupportedCardType[] = [
  createRssSource(
    'simonwillison',
    'Simon Willison',
    'https://simonwillison.net/',
    'https://simonwillison.net/atom/everything/'
  ),
  createRssSource(
    'spoon-tamago',
    'Spoon & Tamago',
    'https://www.spoon-tamago.com/',
    'https://www.spoon-tamago.com/feed/'
  ),
  createRssSource(
    'ithome',
    'iThome',
    'https://www.ithome.com.tw/',
    'https://www.ithome.com.tw/rss'
  ),
  createRssSource('sidebar', 'Sidebar', 'https://sidebar.io/', 'https://sidebar.io/feed.xml'),
  createRssSource(
    'codrops',
    'Codrops',
    'https://tympanus.net/codrops/',
    'https://tympanus.net/codrops/feed/'
  ),
  createRssSource('dezeen', 'Dezeen', 'https://www.dezeen.com/', 'https://www.dezeen.com/feed/'),
]

/** 第一次開啟時的分欄順序。 */
export const DEFAULT_CARDS: SelectedCard[] = [
  'hackernews',
  'simonwillison',
  'spoon-tamago',
  'github',
  'ithome',
  'sidebar',
  'codrops',
  'dezeen',
].map((name, id) => ({
  id,
  name,
  type: DEFAULT_RSS_SOURCES.some((source) => source.value === name) ? 'rss' : 'supported',
}))

const DIRECT_FEED_HOSTS = new Set(
  DEFAULT_RSS_SOURCES.map((source) => new URL(source.feedUrl as string).host)
)

/** manifest 已授權這些網站，擴充功能可以直接讀取，不必經過上游的伺服器。 */
export const isDirectFeed = (feedUrl: string) => {
  try {
    return DIRECT_FEED_HOSTS.has(new URL(feedUrl).host)
  } catch {
    return false
  }
}
