import { HiSparkles } from 'react-icons/hi'
import { ChipsSet } from 'src/components/Elements'
import { SettingsContentLayout } from 'src/components/Layout/SettingsContentLayout/SettingsContentLayout'
import { AI_PROMPT_ENGINES } from 'src/config/SearchEngines'
import { identifyUserSearchEngine, trackSearchEngineSelect } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { AddSearchEngine } from './AddSearchEngine'
import { SettingsSectionHeader } from './ui'

export const SearchEngineSettings = () => {
  const { promptEngines, promptEngine, removeSearchEngine, setPromptEngine } = useUserPreferences()
  const mergedSearchEngines = [...AI_PROMPT_ENGINES, ...promptEngines]

  return (
    <SettingsContentLayout
      title="搜尋列"
      description="選擇搜尋列要用 Google 搜尋，或把問題送到哪個 AI。也可以用網址加入其他服務。">
      <>
        <ChipsSet
          canSelectMultiple={false}
          options={mergedSearchEngines.map((engine) => {
            return {
              label: engine.label,
              value: engine.url,
              removeable: engine.default === false,
              icon:
                engine?.default === false ? (
                  <HiSparkles />
                ) : (
                  <img
                    className="lang_icon"
                    src={`/searchengine_logos/${engine.label.toLowerCase()}_logo.svg`}
                  />
                ),
            }
          })}
          defaultValues={[mergedSearchEngines.find((se) => se.label === promptEngine)?.url || '']}
          onRemove={(option) => {
            removeSearchEngine(option.value)
          }}
          onChange={(changes) => {
            const value = changes.option

            identifyUserSearchEngine(value.label)
            trackSearchEngineSelect(value.label)
            setPromptEngine(value.label)
          }}
        />
        <hr />
        <>
          <SettingsSectionHeader
            title="加入其他服務"
            description="貼上查詢網址，問題會接在最後面。"
          />
          <AddSearchEngine />
        </>
      </>
    </SettingsContentLayout>
  )
}
