import { useQuery } from '@tanstack/react-query'
import * as htmlparser2 from 'htmlparser2'
import { isDirectFeed } from 'src/config/defaultSources'
import { axios } from 'src/lib/axios'
import { ExtractFnReturnType, QueryConfig } from 'src/lib/react-query'
import { Article } from 'src/types'
import { isWebOrExtensionVersion } from 'src/utils/Environment'

type RssInfoType = {
  title: string
  link: string
  icon?: string
}

export const getRssUrlFeed = async (rssUrl: string): Promise<RssInfoType> => {
  return axios.get('/engine/rss_info/', { params: { url: rssUrl } })
}

const DIRECT_FEED_TIMEOUT = 15_000

/** 有些 feed 會把標題裡的 &amp;、&#8217; 再編碼一次。 */
const decodeEntities = (text: string) =>
  (text.includes('&') && new DOMParser().parseFromString(text, 'text/html').body.textContent) ||
  text

const parseArticles = (xml: string): Article[] =>
  (htmlparser2.parseFeed(xml)?.items ?? [])
    .filter((item) => item.title && item.link)
    .map((item) => ({
      id: item.id || item.link,
      title: decodeEntities(item.title as string).trim(),
      url: item.link,
      published_at: item.pubDate ? item.pubDate.getTime() : NaN,
      source: 'customFeed',
    })) as Article[]

const fetchFeedDirectly = async (feedUrl: string): Promise<Article[]> => {
  const response = await fetch(feedUrl, {
    credentials: 'omit',
    signal: AbortSignal.timeout(DIRECT_FEED_TIMEOUT),
  })
  if (!response.ok) {
    throw new Error(`${response.status}`)
  }
  return parseArticles(await response.text())
}

const getArticles = async (feedUrl: string): Promise<Article[]> => {
  if (isWebOrExtensionVersion() === 'extension' && isDirectFeed(feedUrl)) {
    try {
      const articles = await fetchFeedDirectly(feedUrl)
      if (articles.length) return articles
    } catch {
      // 直接讀取失敗時，改由上游的伺服器代為讀取。
    }
  }
  return parseArticles(await axios.get('/engine/remote_feed', { params: { feedUrl } }))
}

type QueryFnType = typeof getArticles

type UseGetArticlesOptions = {
  config?: QueryConfig<QueryFnType>
  feedUrl: string
}

export const useRssFeed = ({ feedUrl, config }: UseGetArticlesOptions) => {
  return useQuery<ExtractFnReturnType<QueryFnType>>({
    ...config,
    queryKey: [feedUrl],
    queryFn: () => getArticles(feedUrl),
  })
}
