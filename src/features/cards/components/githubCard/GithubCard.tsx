import { MenuDivider, MenuItem } from '@szhsin/react-menu'
import { useCallback, useMemo } from 'react'
import { MdTrendingUp } from 'react-icons/md'
import { VscRepoForked, VscStarFull } from 'react-icons/vsc'
import { Card } from 'src/components/Elements'
import { ListRepoComponent } from 'src/components/List/ListRepoComponent'
import { dateRanges } from 'src/config'
import { useUserPreferences } from 'src/stores/preferences'
import { CardPropsType, Repository } from 'src/types'
import { useGetGithubRepos } from '../../api/getGithubRepos'
import { useLazyListLoad } from '../../hooks/useLazyListLoad'
import {
  ALL_LANGUAGES_OPTION,
  isProgrammingLanguage,
  MY_PROGRAMMING_LANGUAGES_OPTION,
  PROGRAMMING_LANGUAGES,
} from '../../config/languages'
import { CardHeaderPill } from '../CardHeaderPill'
import { CARD_MENU_ITEM_CLASS, MemoizedCardSettings } from '../CardSettings'
import RepoItem from './RepoItem'

export function GithubCard(props: CardPropsType) {
  const { meta } = props

  const { ref, isVisible } = useLazyListLoad()
  const setCardSettings = useUserPreferences((state) => state.setCardSettings)
  const cardSettings = useUserPreferences((state) => state.cardsSettings?.[meta.value])
  const userSelectedTags = useUserPreferences((state) => state.userSelectedTags)
  const { dateRange, language, sortBy } = cardSettings ?? {}

  const myLanguages = useMemo(
    () => userSelectedTags.map((tag) => tag.value).filter(isProgrammingLanguage),
    [userSelectedTags]
  )
  const languageOptions = useMemo(
    () => [
      ALL_LANGUAGES_OPTION,
      ...(myLanguages.length ? [MY_PROGRAMMING_LANGUAGES_OPTION] : []),
      ...PROGRAMMING_LANGUAGES,
    ],
    [myLanguages]
  )
  // 上方主題列可能寫入不是程式語言的主題，這時顯示全部語言。
  const selectedLanguage =
    languageOptions.find((option) => option.value === language) ?? ALL_LANGUAGES_OPTION

  const queryLanguages = useMemo(() => {
    if (selectedLanguage.value === ALL_LANGUAGES_OPTION.value) return []
    if (selectedLanguage.value === MY_PROGRAMMING_LANGUAGES_OPTION.value) return myLanguages
    return [selectedLanguage.value]
  }, [selectedLanguage, myLanguages])

  const selectedDateRange = useMemo(
    () => dateRanges.find((date) => date.value === dateRange) || dateRanges[0],
    [dateRange]
  )

  const { data, error, isLoading } = useGetGithubRepos({
    languages: queryLanguages,
    dateRange: selectedDateRange.value,
    config: {
      enabled: isVisible,
    },
  })

  const renderItem = useCallback(
    (item: Repository) => (
      <RepoItem
        item={item}
        key={item.id}
        selectedTag={selectedLanguage}
        analyticsTag={meta.analyticsTag}
        dateRange={dateRange}
      />
    ),
    [meta.analyticsTag, selectedLanguage, dateRange]
  )

  const headerTitle = useMemo(() => {
    return (
      <>
        GitHub{' '}
        <CardHeaderPill
          label="切換程式語言"
          options={languageOptions}
          value={selectedLanguage.value}
          onSelect={(language) => setCardSettings(meta.value, { ...cardSettings, language })}
        >
          {selectedLanguage.label}
        </CardHeaderPill>{' '}
        <CardHeaderPill
          label="切換時間範圍"
          options={dateRanges}
          value={selectedDateRange.value}
          onSelect={(dateRange) => setCardSettings(meta.value, { ...cardSettings, dateRange })}
        >
          {selectedDateRange.label.toLowerCase()}
        </CardHeaderPill>
      </>
    )
  }, [
    selectedLanguage,
    languageOptions,
    selectedDateRange,
    meta.value,
    cardSettings,
    setCardSettings,
  ])

  return (
    <Card
      ref={ref}
      titleComponent={headerTitle}
      settingsComponent={
        <MemoizedCardSettings
          url={meta.link}
          id={meta.value}
          sortBy={sortBy}
          language={selectedLanguage.value}
          languageOptions={languageOptions}
          languageMenuLabel="程式語言"
          customStartMenuItems={
            <>
              {dateRanges.map((date) => (
                <MenuItem
                  className={CARD_MENU_ITEM_CLASS}
                  value={date.value}
                  disabled={selectedDateRange.value === date.value}
                  onClick={() => {
                    setCardSettings(meta.value, { ...cardSettings, dateRange: date.value })
                  }}
                >
                  {date.label}
                </MenuItem>
              ))}
              <MenuDivider className="!bg-card-border" />
            </>
          }
          sortOptions={[
            { label: '熱門排名', value: 'rank', icon: <MdTrendingUp /> },
            {
              label: '星數',
              value: 'stars_count',
              icon: <VscStarFull />,
            },
            {
              label: '期間新增星數',
              value: 'stars_in_range',
              icon: <VscStarFull />,
            },
            {
              label: '分支數',
              value: 'forks_count',
              icon: <VscRepoForked />,
            },
          ]}
        />
      }
      {...props}
    >
      <ListRepoComponent
        header={
          data?.isFallback ? (
            <p className="m-0 px-4 py-2 text-xs text-text-secondary">
              讀不到 Trending 頁，改列出{selectedDateRange.label}新建立的熱門專案。
            </p>
          ) : undefined
        }
        sortBy={sortBy as keyof Repository}
        items={data?.repos}
        error={error}
        isLoading={isLoading}
        renderItem={renderItem}
      />
    </Card>
  )
}
