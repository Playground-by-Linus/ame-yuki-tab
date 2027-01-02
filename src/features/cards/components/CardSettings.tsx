import {
  ControlledMenu,
  MenuDivider,
  MenuItem,
  SubMenu,
  useHover,
  useMenuState,
} from '@szhsin/react-menu'
import '@szhsin/react-menu/dist/index.css'
import '@szhsin/react-menu/dist/transitions/zoom.css'
import clsx from 'clsx'
import { Fragment, memo, useCallback, useMemo, useRef } from 'react'
import { AiOutlineCode } from 'react-icons/ai'
import { BsBoxArrowInUpRight } from 'react-icons/bs'
import { FiFilter } from 'react-icons/fi'
import { GoGear } from 'react-icons/go'
import { IoTrashBinOutline } from 'react-icons/io5'
import { LiaSortSolid } from 'react-icons/lia'
import { MdDateRange } from 'react-icons/md'
import { useMediaQuery } from 'react-responsive'
import { useUserPreferences } from 'src/stores/preferences'
import { useShallow } from 'zustand/shallow'
import { MY_LANGUAGES_OPTION } from '../config'
import { useCardLanguageOptions } from '../hooks/useCardLanguageOptions'

type SortOption = { label: string; value: string; icon?: React.ReactNode }

type CardSettingsProps = {
  url?: string
  id: string
  sortBy?: string
  globalTag?: { label: string; value: string }
  language?: string
  showLanguageFilter?: boolean
  showDateRangeFilter?: boolean
  languageOptions?: { label: string; value: string }[]
  languageMenuLabel?: string
  customStartMenuItems?: React.ReactNode
  sortOptions?: ((defaults: SortOption[]) => SortOption[]) | SortOption[]
}

const DEFAULT_SORT_OPTIONS = [{ label: '最新', value: 'published_at', icon: <MdDateRange /> }]
const SPECIAL_LABELS = ['全部', MY_LANGUAGES_OPTION.label.toLowerCase()]
export const CARD_MENU_ITEM_CLASS =
  'card-menu-item flex w-full flex-row items-center gap-2 font-sans text-sm [&_svg]:text-[1.1em]'
export const CARD_MENU_CLASS =
  '!rounded-xl !border !border-card-border !bg-card-bg !text-text-primary !shadow-xl'

const CardSettings = ({
  id,
  url,
  sortBy,
  globalTag,
  language,
  showLanguageFilter = true,
  showDateRangeFilter = true,
  languageOptions,
  languageMenuLabel = '主題',
  customStartMenuItems,
  sortOptions,
}: CardSettingsProps) => {
  const { openLinksNewTab, removeCard, setCardSettings, cardSettings } = useUserPreferences(
    useShallow((state) => ({
      openLinksNewTab: state.openLinksNewTab,
      removeCard: state.removeCard,
      setCardSettings: state.setCardSettings,
      cardSettings: state.cardsSettings?.[id],
    }))
  )

  const defaultOptions = useCardLanguageOptions(globalTag)
  const userTagsMemo = languageOptions ?? defaultOptions

  const resolvedSortOptions = useMemo(() => {
    return typeof sortOptions === 'function'
      ? sortOptions(DEFAULT_SORT_OPTIONS)
      : sortOptions || DEFAULT_SORT_OPTIONS
  }, [sortOptions])

  const onOpenSourceUrlClicked = useCallback(() => {
    if (!url) return
    window.open(url, openLinksNewTab ? '_blank' : '_self')
  }, [url, openLinksNewTab])

  const firstSpecialIndex = useMemo(
    () => userTagsMemo.findIndex((tag) => SPECIAL_LABELS.includes(tag.label.toLowerCase())),
    [userTagsMemo]
  )

  const isMobile = useMediaQuery({ maxWidth: 767 })
  const menuIcon = isMobile ? <FiFilter /> : <GoGear />
  const anchorRef = useRef<HTMLButtonElement>(null!)
  const [menuProps, toggleMenu] = useMenuState({ transition: true })
  const { anchorProps, hoverProps } = useHover(menuProps.state, toggleMenu)

  return (
    <>
      <button
        {...anchorProps}
        ref={anchorRef}
        type="button"
        aria-label="開啟這一欄的設定"
        aria-haspopup="menu"
        aria-expanded={menuProps.state === 'open' || menuProps.state === 'opening'}
        className={clsx(
          'flex size-8 cursor-pointer items-center justify-center text-base hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          isMobile && 'size-full'
        )}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            toggleMenu(true)
          }
        }}
      >
        {menuIcon}
      </button>
      <ControlledMenu
        {...menuProps}
        {...hoverProps}
        anchorRef={anchorRef}
        aria-label="這一欄的設定"
        portal={true}
        menuClassName={CARD_MENU_CLASS}
        direction={'bottom'}
        align="start"
        onClose={(event) => {
          toggleMenu(false)
          if (event.key) anchorRef.current?.focus()
        }}
      >
        {customStartMenuItems}
        {showLanguageFilter && userTagsMemo.length > 0 && (
          <SubMenu
            itemProps={{ className: CARD_MENU_ITEM_CLASS }}
            menuClassName={CARD_MENU_CLASS}
            label={
              <span className="flex w-full items-center gap-2">
                <AiOutlineCode /> {languageMenuLabel}
              </span>
            }
          >
            {userTagsMemo.map((tag, i) => (
              <Fragment key={tag.value}>
                {i === firstSpecialIndex && <MenuDivider className="!bg-card-border" />}
                <MenuItem
                  className={CARD_MENU_ITEM_CLASS}
                  type="radio"
                  value={tag.value}
                  disabled={language === tag.value}
                  onClick={() => {
                    setCardSettings(id, { ...cardSettings, language: tag.value })
                  }}
                >
                  {tag.label}
                </MenuItem>
              </Fragment>
            ))}
          </SubMenu>
        )}

        {showDateRangeFilter && (
          <SubMenu
            itemProps={{ className: CARD_MENU_ITEM_CLASS }}
            menuClassName={CARD_MENU_CLASS}
            label={
              <span className="flex w-full items-center gap-2">
                <LiaSortSolid />
                排序
              </span>
            }
          >
            {resolvedSortOptions.map((option) => (
              <MenuItem
                className={CARD_MENU_ITEM_CLASS}
                key={option.value}
                disabled={sortBy === option.value}
                onClick={() => {
                  setCardSettings(id, { ...cardSettings, sortBy: option.value })
                }}
              >
                {option.icon} {option.label}
              </MenuItem>
            ))}
          </SubMenu>
        )}
        {(showDateRangeFilter || showLanguageFilter) && <MenuDivider className="!bg-card-border" />}
        <MenuItem
          className={CARD_MENU_ITEM_CLASS}
          onClick={() => {
            removeCard(id)
          }}
        >
          <IoTrashBinOutline />
          移除這一欄
        </MenuItem>
        <MenuItem className={CARD_MENU_ITEM_CLASS} onClick={onOpenSourceUrlClicked} disabled={!url}>
          <BsBoxArrowInUpRight />
          前往原站
        </MenuItem>
      </ControlledMenu>
    </>
  )
}

export const MemoizedCardSettings = memo(CardSettings)
