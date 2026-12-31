import clsx from 'clsx'
import { AiFillMobile, AiFillSecurityScan } from 'react-icons/ai'
import { BsArrowRight, BsFillGearFill } from 'react-icons/bs'
import { FaDatabase, FaPaintBrush, FaRobot, FaServer } from 'react-icons/fa'
import { RiDeviceFill } from 'react-icons/ri'
import { TbDots } from 'react-icons/tb'
import { Tag, useRemoteConfigStore } from 'src/features/remoteConfig'
import { useUserPreferences } from 'src/stores/preferences'
import { Occupation } from '../../types'

const OCCUPATIONS: Occupation[] = [
  {
    title: '前端工程師',
    value: 'frontend',
    icon: FaPaintBrush,
    sources: ['devto', 'github', 'medium', 'hashnode'],
    tags: ['frontend', 'javascript', 'typescript', 'css', 'react', 'vue.js', 'angularjs'],
  },
  {
    title: '後端工程師',
    value: 'backend',
    icon: BsFillGearFill,
    sources: ['devto', 'github', 'medium', 'hashnode'],
    tags: ['backend', 'go', 'php', 'ruby', 'rust', 'r'],
  },
  {
    title: '全端工程師',
    icon: RiDeviceFill,
    value: 'fullstack',
    sources: ['devto', 'github', 'medium', 'hashnode'],
    tags: ['webdev', 'javascript', 'typescript', 'php', 'devops'],
  },
  {
    title: '行動開發',
    value: 'mobile',
    icon: AiFillMobile,
    sources: ['reddit', 'github', 'medium', 'hashnode'],
    tags: [
      'mobile',
      'android',
      'kotlin',
      'java',
      'ios',
      'swift',
      'objectivec',
      'react native',
      'flutter',
    ],
  },
  {
    title: 'DevOps 工程師',
    value: 'devops',
    icon: FaServer,
    sources: ['hackernoon', 'github', 'reddit', 'hackernews'],
    tags: ['devops', 'kubernetes', 'docker', 'bash'],
  },
  {
    title: '資料工程師',
    value: 'data',
    icon: FaDatabase,
    sources: ['hackernoon', 'github', 'reddit', 'devto'],
    tags: ['data science', 'python', 'artificial intelligence', 'machine learning'],
  },
  {
    title: '資安工程師',
    value: 'security',
    icon: AiFillSecurityScan,
    sources: ['hackernoon', 'github', 'reddit', 'devto'],
    tags: ['security', 'cpp', 'bash', 'python'],
  },
  {
    title: '機器學習工程師',
    value: 'ai',
    icon: FaRobot,
    sources: ['github', 'hackernoon', 'hackernews', 'devto'],
    tags: ['artificial intelligence', 'machine learning', 'python'],
  },
  {
    title: '其他',
    value: 'other',
    icon: TbDots,
    sources: ['hackernews', 'github', 'producthunt', 'devto'],
    tags: ['webdev', 'mobile'],
  },
]

export const HelloTab = () => {
  const {
    markOnboardingAsCompleted,
    setCardSettings,
    setCards,
    setTags,
    setOccupation,
    occupation,
  } = useUserPreferences()

  const { tags } = useRemoteConfigStore()

  const onStartClicked = () => {
    const selectedOccupation = OCCUPATIONS.find((occ) => occ.title === occupation)
    if (selectedOccupation) {
      setOccupation(selectedOccupation.value)
      setCards(
        selectedOccupation.sources.map((source, index) => ({
          id: index,
          name: source,
          type: 'supported',
        }))
      )
      const userTags = selectedOccupation.tags
        .map((tag) => {
          return tags.find((t) => t.value === tag)
        })
        .filter(Boolean) as Array<Tag>

      setTags(userTags)
      for (const source of selectedOccupation.sources) {
        setCardSettings(source, {
          language: selectedOccupation.tags[0],
          sortBy: 'published_at',
        })
      }
    }

    markOnboardingAsCompleted()
  }

  return (
    <div>
      <div className="flex flex-col justify-center gap-2.5 pb-6 pt-2 md:pb-11 md:pt-8">
        <h1 className="text-center text-xl font-bold leading-snug text-[var(--tab-title-color)] md:text-2xl">
          先設定你的新分頁
        </h1>
        <p className="text-center text-base text-[var(--tab-description-color)] md:text-lg">
          選一個最接近的角色，會先幫你排好來源。
        </p>
      </div>
      <div className="grid auto-rows-[minmax(88px,auto)] grid-cols-2 gap-3 md:mx-[72px] md:auto-rows-[minmax(110px,auto)] md:grid-cols-3 md:gap-[18px]">
        {OCCUPATIONS.map((occ) => {
          return (
            <button
              type="button"
              key={occ.title}
              aria-pressed={occupation === occ.title}
              onClick={() => setOccupation(occ.title)}
              className={clsx(
                'flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-card-border bg-transparent px-3 py-3 text-chip-fg hover:border-tabs-active hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                occupation === occ.title &&
                  '!border-chip-active-bg !bg-chip-active-bg !text-chip-active-fg'
              )}>
              <span>
                <occ.icon className="h-6 w-6 text-inherit" />
              </span>
              <span className="text-center text-sm leading-snug text-inherit">{occ.title}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-6 flex items-center justify-center md:mt-8">
        {occupation && (
          <button
            type="button"
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[var(--tab-positive-button-background)] px-4 py-2 text-[var(--tab-positive-button-text)] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:min-h-0 md:w-auto"
            onClick={onStartClicked}>
            <BsArrowRight /> 開始使用
          </button>
        )}
      </div>
    </div>
  )
}
