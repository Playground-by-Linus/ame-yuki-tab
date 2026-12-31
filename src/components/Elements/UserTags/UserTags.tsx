import { useMemo } from 'react'
import { FiPlus } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { useUserPreferences } from 'src/stores/preferences'
import { useUiStore } from 'src/stores/ui'
import { twMerge } from 'tailwind-merge'
import { useShallow } from 'zustand/shallow'

export const UserTags = () => {
  const { userSelectedTags, activeUserTag, setActiveUserTag } = useUserPreferences(
    useShallow((state) => ({
      userSelectedTags: state.userSelectedTags,
      activeUserTag: state.activeUserTag,
      setActiveUserTag: state.setActiveUserTag,
    }))
  )
  const dndOverlayVisible = useUiStore((state) => state.dndOverlayVisible)

  const selectedTag = userSelectedTags.some((tag) => tag.value === activeUserTag)
    ? activeUserTag
    : 'all'

  const tagsList = useMemo(() => {
    const tags = userSelectedTags.map((tag) => ({
      label: tag.label,
      value: tag.value,
    }))

    if (tags.length === 0) {
      return tags
    }

    return [
      {
        label: '全部',
        value: 'all',
      },
      ...tags,
    ]
  }, [userSelectedTags])

  const tagClasses =
    'relative inline-flex h-10 cursor-pointer items-center border-0 bg-transparent p-0 text-sm transition-colors duration-150 hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary'

  return (
    <div
      className={twMerge(
        'hidden flex-wrap items-center gap-x-6 transition-[opacity,visibility] duration-300 md:flex',
        dndOverlayVisible && 'invisible opacity-0'
      )}
    >
      {tagsList.map((tag) => (
        <button
          key={tag.value}
          className={twMerge(
            tagClasses,
            selectedTag === tag.value
              ? 'text-text-primary after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:bg-primary'
              : 'text-text-secondary'
          )}
          aria-pressed={selectedTag === tag.value}
          onClick={() => setActiveUserTag(tag.value === 'all' ? null : tag.value)}
        >
          {tag.label}
        </button>
      ))}
      <Link
        to="/settings/topics"
        className={twMerge(tagClasses, 'text-base text-text-secondary')}
        aria-label="編輯主題"
      >
        <FiPlus />
      </Link>
    </div>
  )
}
