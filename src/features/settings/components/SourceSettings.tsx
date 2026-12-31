import { useMemo, useState } from 'react'
import { BsChevronDown, BsChevronUp } from 'react-icons/bs'
import { FaBuilding, FaEnvelope, FaRss, FaUsers } from 'react-icons/fa'
import { Button, ChipsSet, ConfirmModal, Modal, showToast } from 'src/components/Elements'
import { SettingsContentLayout } from 'src/components/Layout/SettingsContentLayout/SettingsContentLayout'
import { SUPPORTED_CARDS } from 'src/config/supportedCards'
import CardIcon from 'src/features/cards/components/rssCard/CardIcon'
import { trackSourceAdd, trackSourceRemove } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { Option } from 'src/types'
import { RssSetting } from './RssSetting'

const SOURCE_GROUPS = [
  { value: 'platforms', label: '平台與論壇', icon: <FaUsers /> },
  { value: 'company-blogs', label: '公司部落格', icon: <FaBuilding /> },
  { value: 'newsletters', label: '電子報', icon: <FaEnvelope /> },
  { value: 'rss', label: '我的 RSS', icon: <FaRss /> },
]

export const SourceSettings = () => {
  const { cards, setCards, userCustomCards, setUserCustomCards } = useUserPreferences()
  const [showAddSource, setShowAddSource] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState(
    SOURCE_GROUPS.map((group) => group.value)
  )
  const [confirmDelete, setConfirmDelete] = useState<{
    showModal: boolean
    option?: Option
  }>({
    showModal: false,
    option: undefined,
  })

  const groupedSources = useMemo(() => {
    const groups: Record<string, Option[]> = {}
    SUPPORTED_CARDS.forEach((source) => {
      ;(groups[source.category || 'platforms'] ??= []).push({
        label: source.label,
        value: source.value,
        icon: source.icon,
      })
    })
    if (userCustomCards.length > 0) {
      groups.rss = userCustomCards.map((source) => ({
        label: source.label,
        value: source.value,
        removeable: true,
        icon: <CardIcon url={source.icon as string} />,
      }))
    }
    Object.values(groups).forEach((sources) =>
      sources.sort((a, b) => a.label.localeCompare(b.label))
    )
    return groups
  }, [userCustomCards])

  return (
    <SettingsContentLayout
      title="來源"
      description={`點一下就能加入或移除，主畫面會依這裡的選擇排列。`}
      actions={
        <Button
          startIcon={<FaRss />}
          className="shrink-0 whitespace-nowrap"
          onClick={() => setShowAddSource(true)}>
          加入 RSS
        </Button>
      }>
      <>
        {showAddSource && (
          <Modal
            showModal={showAddSource}
            onClose={() => setShowAddSource(false)}
            header={{ title: '加入 RSS', icon: <FaRss /> }}>
            <div className="flex flex-col gap-4">
              <p className="text-sm text-text-secondary">貼上 RSS 網址，它會變成主畫面的一欄。</p>
              <RssSetting onAdded={() => setShowAddSource(false)} />
            </div>
          </Modal>
        )}
        <ConfirmModal
          showModal={confirmDelete.showModal}
          title={`刪除 ${confirmDelete.option?.label}？`}
          description="刪除後要重新貼上 RSS 網址才能加回來。"
          onClose={() =>
            setConfirmDelete({
              showModal: false,
              option: undefined,
            })
          }
          onConfirm={() => {
            if (!confirmDelete.option) {
              return
            }

            const newUserCards = userCustomCards.filter(
              (card) => card.value !== confirmDelete.option?.value
            )
            const newCards = cards.filter((card) => card.name !== confirmDelete.option?.value)
            setCards(newCards)
            setUserCustomCards(newUserCards)
            showToast(`已刪除 ${confirmDelete.option.label}`, { variant: 'success' })
            setConfirmDelete({ showModal: false, option: undefined })
          }}
        />
        <div className="flex flex-col gap-6">
          {SOURCE_GROUPS.filter((group) => groupedSources[group.value]?.length).map((group) => {
            const expanded = expandedCategories.includes(group.value)
            return (
              <div key={group.value}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`source-group-${group.value}`}
                  className="mb-4 inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent text-base text-text-primary"
                  onClick={() =>
                    setExpandedCategories((categories) =>
                      expanded
                        ? categories.filter((category) => category !== group.value)
                        : [...categories, group.value]
                    )
                  }>
                  <span className="inline-flex items-center text-base">{group.icon}</span>
                  <span>{group.label}</span>
                  <span className="inline-flex items-center">
                    {expanded ? (
                      <BsChevronUp className="text-xs" />
                    ) : (
                      <BsChevronDown className="text-xs" />
                    )}
                  </span>
                </button>
                {expanded && (
                  <div id={`source-group-${group.value}`}>
                    <ChipsSet
                      className="mt-3"
                      canSelectMultiple={true}
                      options={groupedSources[group.value]}
                      defaultValues={cards.map((source) => source.name)}
                      onRemove={(option) => {
                        setConfirmDelete({ showModal: true, option })
                      }}
                      onChange={(changes) => {
                        if (changes.action == 'ADD') {
                          setCards([
                            ...cards,
                            {
                              id: Math.max(-1, ...cards.map((card) => card.id)) + 1,
                              name: changes.option.value,
                              type: group.value === 'rss' ? 'rss' : 'supported',
                            },
                          ])
                          trackSourceAdd(changes.option.value)
                          showToast(`已加入 ${changes.option.label}`, { variant: 'success' })
                        } else {
                          setCards(cards.filter((card) => card.name !== changes.option.value))
                          trackSourceRemove(changes.option.value)
                          showToast(`已移除 ${changes.option.label}`, { variant: 'info' })
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </>
    </SettingsContentLayout>
  )
}
