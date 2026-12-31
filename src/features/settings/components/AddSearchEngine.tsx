import { useState } from 'react'
import { isValidURL } from 'src/utils/UrlUtils'

import { TiPlus } from 'react-icons/ti'
import { Button } from 'src/components/Elements'
import { AI_PROMPT_ENGINES } from 'src/config/SearchEngines'
import { useUserPreferences } from 'src/stores/preferences'
import { SettingsField, SettingsFormRow, SettingsHint, SettingsTextInput } from './ui'

export const AddSearchEngine = () => {
  const { addSearchEngine, promptEngines } = useUserPreferences()
  const [searchEngineUrl, setSearchEngineUrl] = useState<string | undefined>()
  const [inputFeedback, setInputFeedback] = useState<string | undefined>()
  const mergedEngines = [...AI_PROMPT_ENGINES, ...promptEngines]

  const onAddSearchEngine = async () => {
    if (!searchEngineUrl) {
      setInputFeedback('請輸入網址')
      return
    }

    if (!isValidURL(searchEngineUrl)) {
      setInputFeedback('網址格式不對，請檢查後再試一次')
      return
    }

    if (mergedEngines.some((se) => se.url === searchEngineUrl)) {
      setInputFeedback('這個搜尋列已經加過了')
      return
    }

    // Get label from url
    const url = new URL(searchEngineUrl)
    const label = url.hostname.replace('www.', '').split('.')[0]

    addSearchEngine({ label: label, url: searchEngineUrl, default: false })
    setInputFeedback('已加入')
  }

  return (
    <SettingsField title="網址">
      <SettingsFormRow>
        <SettingsTextInput
          type="text"
          value={searchEngineUrl || ''}
          onChange={(e) => setSearchEngineUrl(e.target.value)}
          placeholder="https://chatgpt.com?q="
        />
        <div>
          <Button startIcon={<TiPlus />} size="small" onClick={onAddSearchEngine}>
            加入
          </Button>
        </div>
      </SettingsFormRow>
      {inputFeedback && (
        <SettingsHint>
          <p>{inputFeedback}</p>
        </SettingsHint>
      )}
    </SettingsField>
  )
}
