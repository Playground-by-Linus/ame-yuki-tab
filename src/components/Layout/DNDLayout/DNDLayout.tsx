import { FiChevronDown } from 'react-icons/fi'
import { SearchEngineBar } from 'src/components/Elements/SearchBar/SearchEngineBar'
import { WindowCanvas, WindowClock } from 'src/features/window'
import { useUiStore } from 'src/stores/ui'

export const DNDLayout = () => {
  const dndOverlayVisible = useUiStore((state) => state.dndOverlayVisible)

  const onScrollToCardsLayoutClicked = () => {
    document.querySelector('.AppContent')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="DNDContent relative flex min-h-full flex-col justify-between overflow-hidden px-8 pb-6 pt-12 text-window-fg md:px-16">
      <WindowCanvas />
      <div className="pointer-events-none relative">
        <WindowClock large />
      </div>
      <div className="relative flex flex-col items-start gap-8">
        <SearchEngineBar className="max-w-2xl md:mx-0 md:w-full md:flex-none" />
        <button
          className={`flex h-11 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-base ${
            dndOverlayVisible ? 'visible' : 'invisible'
          }`}
          onClick={onScrollToCardsLayoutClicked}>
          往下看今天的內容
          <FiChevronDown aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
