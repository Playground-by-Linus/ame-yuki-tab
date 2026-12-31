import { useState } from 'react'
import BeatLoader from 'react-spinners/BeatLoader'
import { getRssUrlFeed } from 'src/features/cards'
import { identifyUserCards, trackRssSourceAdd } from 'src/lib/analytics'
import { isValidURL } from 'src/utils/UrlUtils'

import { BsRssFill } from 'react-icons/bs'
import { Button } from 'src/components/Elements'
import { showToast } from 'src/components/Elements/Toast'
import { useUserPreferences } from 'src/stores/preferences'
import { SupportedCardType } from 'src/types'
import { SettingsField, SettingsFormRow, SettingsHint, SettingsTextInput } from './ui'

type RssSettingProps = {
  onAdded?: () => void
}

export const RssSetting = ({ onAdded }: RssSettingProps) => {
  const { cards, setCards, userCustomCards, setUserCustomCards } = useUserPreferences()
  const [rssUrl, setRssUrl] = useState<string | undefined>()
  const [RssInputFeedback, setRssInputFeedback] = useState<string | undefined>()
  const [isRssInputLoading, setIsRssInputLoading] = useState<boolean>(false)

  const onRssAddClick = async () => {
    if (!rssUrl) {
      setRssInputFeedback('請輸入 RSS 網址')
      return
    }

    if (!isValidURL(rssUrl)) {
      setRssInputFeedback('網址格式不對，請檢查後再試一次')
      return
    }

    setIsRssInputLoading(true)

    try {
      const info = await getRssUrlFeed(rssUrl)
      let value = info.title.toLowerCase()

      if (userCustomCards.some((card) => card.link === info.link)) {
        setRssInputFeedback('這個來源已經加過了')
        return
      }

      let customCard: SupportedCardType = {
        feedUrl: rssUrl,
        label: info.title,
        value,
        analyticsTag: value,
        link: info.link,
        type: 'rss',
        icon: info.icon,
      }
      setUserCustomCards([...userCustomCards, customCard])
      const newCards = [
        ...cards,
        { id: cards.length, name: customCard.value, type: customCard.type },
      ]
      setCards(newCards)
      showToast(`已加入 ${customCard.label}`, { variant: 'success' })
      //setSelectedCards(newCards)
      identifyUserCards(newCards.map((card) => card.name))
      trackRssSourceAdd(customCard.value)
      setRssUrl('')
      setRssInputFeedback('已加入')
      onAdded?.()
    } catch (_) {
      setRssInputFeedback('讀不到這個 RSS，請檢查網址後再試一次')
    } finally {
      setIsRssInputLoading(false)
    }
  }

  return (
    <SettingsField title="RSS 網址">
      <SettingsFormRow>
        <SettingsTextInput
          type="text"
          value={rssUrl || ''}
          onChange={(e) => setRssUrl(e.target.value)}
          placeholder="https://url.com/rss/feed"
        />
        {isRssInputLoading ? (
          <BeatLoader color={'#A9B2BD'} loading={isRssInputLoading} size={6} />
        ) : (
          <div>
            <Button
              startIcon={<BsRssFill />}
              size="small"
              variant="primary"
              onClick={onRssAddClick}>
              加入
            </Button>
          </div>
        )}
      </SettingsFormRow>
      {RssInputFeedback && (
        <SettingsHint>
          <p>{RssInputFeedback}</p>
        </SettingsHint>
      )}
    </SettingsField>
  )
}
