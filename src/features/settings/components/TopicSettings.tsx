import { useEffect, useMemo, useState } from 'react'
import { AiFillMobile } from 'react-icons/ai'
import { BsChevronDown, BsChevronUp, BsFillGearFill, BsFillShieldLockFill } from 'react-icons/bs'
import { FaDatabase, FaGithub, FaPaintBrush, FaRobot, FaServer } from 'react-icons/fa'
import { IoMdSearch } from 'react-icons/io'
import { RiDeviceFill } from 'react-icons/ri'
import { SiBnbchain } from 'react-icons/si'
import BeatLoader from 'react-spinners/BeatLoader'
import { Button, ChipsSet, SearchBar } from 'src/components/Elements'
import { showToast } from 'src/components/Elements/Toast'
import { SettingsContentLayout } from 'src/components/Layout/SettingsContentLayout/SettingsContentLayout'
import { upstreamRepository } from 'src/config'
import { Tag, useRemoteConfigStatus, useRemoteConfigStore } from 'src/features/remoteConfig'
import { trackLanguageAdd, trackLanguageRemove } from 'src/lib/analytics'
import { useUserPreferences } from 'src/stores/preferences'
import { SettingsSectionHeader } from './ui'

const CATEGORY_TO_ICON: Record<string, React.ReactNode> = {
  frontend: <FaPaintBrush />,
  backend: <BsFillGearFill />,
  fullstack: <RiDeviceFill />,
  mobile: <AiFillMobile />,
  devops: <FaServer />,
  ai: <FaRobot />,
  data: <FaDatabase />,
  security: <BsFillShieldLockFill />,
  blockchain: <SiBnbchain />,
}

const CATEGORY_LABELS: Record<string, string> = {
  frontend: '前端',
  backend: '後端',
  fullstack: '全端',
  mobile: '行動開發',
  devops: 'DevOps',
  ai: 'AI',
  data: '資料',
  security: '資安',
  blockchain: '區塊鏈',
  other: '其他',
}

export const TopicSettings = () => {
  const { userSelectedTags, occupation, followTag, unfollowTag } = useUserPreferences()

  const tags = useRemoteConfigStore((s) => s.tags)
  const hasRemoteConfig = useRemoteConfigStore((s) => s.hasRemoteConfig)
  const { isLoading: isRemoteConfigLoading, isError: isRemoteConfigError } = useRemoteConfigStatus()

  const [searchKeyword, setSearchKeyword] = useState<string>('')
  const suggestionIssueUrl = `${upstreamRepository}/issues/new?title=${encodeURIComponent(
    `Please add the following missing technology${
      searchKeyword.trim() ? `: ${searchKeyword.trim()}` : ''
    }`
  )}`
  const filteredTags = useMemo(() => {
    if (searchKeyword.trim() === '') {
      return tags
    }
    return tags.filter(
      (tag) =>
        tag.label.toLowerCase().includes(searchKeyword.trim().toLowerCase()) ||
        tag.category?.toLowerCase().includes(searchKeyword.trim().toLowerCase())
    )
  }, [tags, searchKeyword])

  const groupedTags = useMemo(() => {
    const groups = filteredTags.reduce<Record<string, Tag[]>>((acc, tag) => {
      ;(acc[tag.category || 'Other'] ??= []).push(tag)
      return acc
    }, {})

    if ('Other' in groups) {
      const { Other, ...rest } = groups
      return { ...rest, Other }
    }

    return groups
  }, [filteredTags])

  const [expandedCategories, setExpandedCategories] = useState<string[]>(
    occupation ? [occupation] : ['backend', 'frontend']
  )

  useEffect(() => {
    if (searchKeyword.trim() === '') {
      return
    }
    setExpandedCategories(Object.keys(groupedTags))
  }, [searchKeyword, groupedTags])

  return (
    <SettingsContentLayout
      title="主題"
      description={`GitHub、DEV 這類來源會依主題篩選內容。`}
      actions={
        <Button
          startIcon={<FaGithub />}
          className="shrink-0 whitespace-nowrap"
          onClick={() => window.open(suggestionIssueUrl, '_blank', 'noopener,noreferrer')}>
          建議新主題
        </Button>
      }>
      {userSelectedTags.length > 0 ? (
        <ChipsSet
          canSelectMultiple={true}
          options={userSelectedTags.map((tag) => ({ ...tag, removeable: true }))}
          defaultValues={userSelectedTags.map((tag) => tag.value)}
          onRemove={(option) => {
            unfollowTag(option as Tag)
            trackLanguageRemove(option.value)
            showToast(`已移除 ${option.label}`, { variant: 'info' })
          }}
          onChange={(changes) => {
            if (changes.action == 'ADD') {
              followTag(changes.option as Tag)
              trackLanguageAdd(changes.option.value)
              showToast(`已加入 ${changes.option.label}`, { variant: 'success' })
            } else {
              unfollowTag(changes.option as Tag)
              trackLanguageRemove(changes.option.value)
              showToast(`已移除 ${changes.option.label}`, { variant: 'info' })
            }
          }}
        />
      ) : (
        <div>
          <p className="m-auto p-4 text-center text-base leading-6">
            還沒有選主題，從下面挑幾個吧。
          </p>
        </div>
      )}

      <hr />

      <SettingsSectionHeader title="更多主題" description="點一下就能加入或移除。" />
      {!hasRemoteConfig ? (
        <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-center text-text-secondary">
          {isRemoteConfigLoading && <BeatLoader color={'#A9B2BD'} loading={true} size={12} />}
          {isRemoteConfigError && (
            <>
              <p className="m-0 font-semibold text-text-primary">主題載入失敗</p>
              <p className="m-0 text-sm">請檢查網路連線後重新整理。</p>
            </>
          )}
        </div>
      ) : (
        <>
          <div>
            <SearchBar
              iconStart={<IoMdSearch className="absolute left-0 h-5 w-5 text-text-secondary" />}
              placeholder="搜尋語言、框架或主題"
              onChange={(keyword) => {
                setSearchKeyword(keyword)
              }}
            />
          </div>
          <div className="mt-3 flex flex-col gap-6">
            {Object.keys(groupedTags).length == 0 ? (
              <div>
                <p className="m-auto p-4 text-center text-base leading-6">
                  找不到，換個關鍵字試試看。
                  <br />
                  如果少了某個主題，可以到原專案
                  <a
                    href={suggestionIssueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold underline underline-offset-2">
                    提出建議
                  </a>
                  。
                </p>
              </div>
            ) : (
              Object.keys(groupedTags).map((category) => (
                <div key={category}>
                  <button
                    className="mb-4 inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent text-base capitalize text-text-primary outline-none"
                    onClick={() =>
                      setExpandedCategories(
                        expandedCategories.includes(category)
                          ? expandedCategories.filter((c) => c !== category)
                          : [...expandedCategories, category]
                      )
                    }>
                    <span className="inline-flex items-center text-base">
                      {CATEGORY_TO_ICON[category.toLowerCase()]}
                    </span>
                    <span>{CATEGORY_LABELS[category.toLowerCase()] || category}</span>
                    <span className="inline-flex items-center">
                      {expandedCategories.includes(category) ? (
                        <BsChevronUp className="text-xs" />
                      ) : (
                        <BsChevronDown className="text-xs" />
                      )}
                    </span>
                  </button>

                  {expandedCategories.includes(category) && (
                    <ChipsSet
                      className="mt-3"
                      canSelectMultiple={true}
                      options={groupedTags[category]
                        .sort((a, b) => (a.label > b.label ? 1 : -1))
                        .map((tag) => ({
                          label: tag.label,
                          value: tag.value,
                        }))}
                      defaultValues={userSelectedTags.map((tag) => tag.value)}
                      onChange={(changes) => {
                        if (changes.action == 'ADD') {
                          followTag(changes.option as Tag)
                          trackLanguageAdd(changes.option.value)
                          showToast(`已加入 ${changes.option.label}`, { variant: 'success' })
                        } else {
                          unfollowTag(changes.option as Tag)
                          trackLanguageRemove(changes.option.value)
                          showToast(`已移除 ${changes.option.label}`, { variant: 'info' })
                        }
                      }}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </SettingsContentLayout>
  )
}
