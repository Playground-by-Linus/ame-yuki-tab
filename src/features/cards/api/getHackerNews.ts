import { useQuery } from '@tanstack/react-query'
import { MAX_ITEMS_PER_CARD } from 'src/config'
import { ExtractFnReturnType, QueryConfig } from 'src/lib/react-query'
import { Article } from 'src/types'

const API = 'https://hacker-news.firebaseio.com/v0'
const REQUEST_TIMEOUT = 15_000

const fetchJson = async (path: string) => {
  const response = await fetch(`${API}/${path}.json`, {
    credentials: 'omit',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT),
  })
  if (!response.ok) throw new Error(`讀不到 Hacker News（${response.status}）。`)
  return response.json()
}

const getStories = async (): Promise<Article[]> => {
  const ids: number[] = await fetchJson('topstories')
  const results = await Promise.allSettled(
    ids.slice(0, MAX_ITEMS_PER_CARD).map((id) => fetchJson(`item/${id}`))
  )

  const stories = results.flatMap((result) => {
    const item = result.status === 'fulfilled' ? result.value : null
    if (!item || item.dead || item.deleted || !item.title) return []

    const discussion = `https://news.ycombinator.com/item?id=${item.id}`
    return {
      id: String(item.id),
      title: item.title,
      url: item.url || discussion,
      canonical_url: discussion,
      source: 'hackernews',
      points_count: item.score ?? 0,
      comments_count: item.descendants ?? 0,
      published_at: item.time * 1000,
      tags: [],
      image_url: '',
    } as Article
  })

  if (!stories.length) throw new Error('讀不到 Hacker News。')
  return stories
}

type UseGetHackerNewsOptions = {
  config?: QueryConfig<typeof getStories>
}

export const useGetHackerNews = ({ config }: UseGetHackerNewsOptions) => {
  return useQuery<ExtractFnReturnType<typeof getStories>>({
    ...config,
    queryKey: ['hackernews_official'],
    queryFn: getStories,
  })
}
