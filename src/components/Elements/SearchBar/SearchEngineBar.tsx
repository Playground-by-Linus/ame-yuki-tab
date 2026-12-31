import { HiSparkles } from 'react-icons/hi'
import { AI_PROMPT_ENGINES } from 'src/config/SearchEngines'
import { trackSearchEngineUse } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { getSafeHttpUrl } from 'src/utils/UrlUtils'
import { SearchBar } from './SearchBar'

export const SearchEngineBar = ({ className }: { className?: string }) => {
  const { promptEngine, promptEngines } = useUserPreferences()
  const mergedEngines = [...AI_PROMPT_ENGINES, ...promptEngines]

  const usedSearchEngine =
    mergedEngines.find((engine) => engine.label.toLowerCase() === promptEngine.toLowerCase()) ||
    mergedEngines[0]

  if (!usedSearchEngine) {
    return null
  }

  return (
    <SearchBar
      className={className}
      iconStart={
        usedSearchEngine.default === false ? (
          <HiSparkles className="absolute left-0 inline-flex h-5 w-5 items-center justify-center rounded-full bg-white p-0.5 text-[#262b2b]" />
        ) : (
          <img
            className="absolute left-0 inline-flex h-5 w-5 items-center justify-center rounded-full bg-white p-0.5"
            src={`/searchengine_logos/${usedSearchEngine.label.toLowerCase()}_logo.svg`}
            alt=""
          />
        )
      }
      onSubmit={(keyword) => {
        trackSearchEngineUse(usedSearchEngine.label)
        const destination = getSafeHttpUrl(`${usedSearchEngine.url}${encodeURIComponent(keyword)}`)
        if (destination) {
          window.open(destination, '_self')
        }
      }}
      placeholder={`問 ${usedSearchEngine.label}`}
    />
  )
}
