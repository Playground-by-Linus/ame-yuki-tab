import { ChipsSet } from 'src/components/Elements'
import { identifyUserMaxVisibleCards, trackMaxVisibleCardsChange } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { Option } from 'src/types'
import { SettingsField, SettingsHint } from '../ui'

export const CardsNumberSettings = () => {
  const { maxVisibleCards, setMaxVisibleCards, layout } = useUserPreferences()

  const onMaxVisibleCardsChange = (selectedChips: Option[]) => {
    if (selectedChips.length) {
      const maxVisibleCards = parseInt(selectedChips[0].value)
      setMaxVisibleCards(maxVisibleCards)
      identifyUserMaxVisibleCards(maxVisibleCards)
      trackMaxVisibleCardsChange(maxVisibleCards)
    }
  }

  if (layout === 'grid') {
    return null // Hide this setting in grid layout
  }

  return (
    <SettingsField title="一次顯示幾欄">
      <ChipsSet
        className={'m-0 alternative-color'}
        canSelectMultiple={false}
        options={[
          {
            label: '3 欄',
            value: '3',
          },
          {
            label: '4 欄',
            value: '4',
          },
          {
            label: '5 欄',
            value: '5',
          },
          {
            label: '6 欄',
            value: '6',
          },
        ]}
        defaultValues={[maxVisibleCards.toString()]}
        onChange={(_, selectedChips) => {
          onMaxVisibleCardsChange(selectedChips)
        }}
      />

      <SettingsHint>螢幕較窄時，實際顯示的欄數會自動減少。</SettingsHint>
    </SettingsField>
  )
}
