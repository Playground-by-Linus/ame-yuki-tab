import { useQuery } from '@tanstack/react-query'
import { ExtractFnReturnType, QueryConfig } from 'src/lib/react-query'
import { Repository } from 'src/types'

export type TrendingRange = 'daily' | 'weekly' | 'monthly'

export type TrendingResult = {
  repos: Repository[]
  /** 讀不到 Trending 頁時改用搜尋 API，結果的意義不同，畫面上要說明。 */
  isFallback: boolean
}

const REQUEST_TIMEOUT = 15_000
const RANGE_DAYS: Record<TrendingRange, number> = { daily: 1, weekly: 7, monthly: 30 }

const toNumber = (text?: string | null) => Number(text?.replace(/[^\d]/g, '') || 0)

const toRepository = (repo: {
  owner: string
  name: string
  description: string
  technology: string
  stars_count: number
  forks_count: number
  stars_in_range?: number
}): Repository => ({
  ...repo,
  id: `${repo.owner}/${repo.name}`,
  title: `${repo.owner}/${repo.name}`,
  url: `https://github.com/${repo.owner}/${repo.name}`,
  source: 'github',
  tags: [],
  comments_count: 0,
  points_count: 0,
  image_url: '',
  published_at: 0,
})

const parseTrending = (html: string): Repository[] => {
  const page = new DOMParser().parseFromString(html, 'text/html')
  return Array.from(page.querySelectorAll('article.Box-row')).flatMap((row) => {
    const path = row.querySelector('h2 a')?.getAttribute('href') ?? ''
    const [, owner, name] = path.split('/')
    if (!owner || !name) return []

    const gained = Array.from(row.querySelectorAll('span'))
      .map((span) => span.textContent?.trim() ?? '')
      .find((text) => /^[\d,]+\s+stars?\s+(today|this week|this month)$/.test(text))

    return toRepository({
      owner,
      name,
      description: row.querySelector('p')?.textContent?.trim() ?? '',
      technology: row.querySelector('[itemprop="programmingLanguage"]')?.textContent?.trim() ?? '',
      stars_count: toNumber(row.querySelector('a[href$="/stargazers"]')?.textContent),
      forks_count: toNumber(row.querySelector('a[href$="/forks"]')?.textContent),
      stars_in_range: gained ? toNumber(gained) : undefined,
    })
  })
}

const fetchTrendingPage = async (language: string | null, range: TrendingRange) => {
  const path = language ? `/${encodeURIComponent(language)}` : ''
  const response = await fetch(`https://github.com/trending${path}?since=${range}`, {
    credentials: 'omit',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT),
  })
  if (!response.ok) throw new Error(`${response.status}`)
  return parseTrending(await response.text())
}

/** 備援：期間內新建立、星數最多的專案。 */
const searchNewRepos = async (language: string | null, range: TrendingRange) => {
  const since = new Date(Date.now() - RANGE_DAYS[range] * 86_400_000).toISOString().slice(0, 10)
  const query = [`created:>=${since}`, language && `language:"${language}"`]
    .filter(Boolean)
    .join(' ')
  const response = await fetch(
    `https://api.github.com/search/repositories?q=${encodeURIComponent(
      query
    )}&sort=stars&order=desc&per_page=30`,
    {
      credentials: 'omit',
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    }
  )
  if (!response.ok) {
    throw new Error(
      response.status === 403 || response.status === 429
        ? 'GitHub 暫時限制了讀取次數，稍後再試。'
        : `讀不到 GitHub（${response.status}）。`
    )
  }
  const { items } = await response.json()
  return (items as any[]).map((item) =>
    toRepository({
      owner: item.owner.login,
      name: item.name,
      description: item.description ?? '',
      technology: item.language ?? '',
      stars_count: item.stargazers_count,
      forks_count: item.forks_count,
    })
  )
}

const getLanguageRepos = async (
  language: string | null,
  range: TrendingRange
): Promise<TrendingResult> => {
  try {
    const repos = await fetchTrendingPage(language, range)
    if (repos.length) return { repos, isFallback: false }
  } catch {
    // 改用下面的搜尋 API。
  }
  return { repos: await searchNewRepos(language, range), isFallback: true }
}

const getRepos = async (languages: string[], range: TrendingRange): Promise<TrendingResult> => {
  if (languages.length <= 1) {
    return getLanguageRepos(languages[0] ?? null, range)
  }

  const results = await Promise.all(
    languages.map((language) => getLanguageRepos(language, range))
  )
  const isFallback = results.some((result) => result.isFallback)
  const unique = new Map(results.flatMap((result) => result.repos).map((repo) => [repo.id, repo]))
  const repos = Array.from(unique.values()).sort((a, b) =>
    isFallback
      ? b.stars_count - a.stars_count
      : (b.stars_in_range ?? 0) - (a.stars_in_range ?? 0)
  )
  return { repos, isFallback }
}

type QueryFnType = () => Promise<TrendingResult>

type UseGetReposOptions = {
  config?: QueryConfig<QueryFnType>
  languages: string[]
  dateRange: TrendingRange
}

export const useGetGithubRepos = ({ config, languages, dateRange }: UseGetReposOptions) => {
  return useQuery<ExtractFnReturnType<QueryFnType>>({
    ...config,
    queryKey: ['github_trending', ...languages, dateRange],
    queryFn: () => getRepos(languages, dateRange),
  })
}
