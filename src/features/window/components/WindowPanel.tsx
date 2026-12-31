import { Link } from 'react-router-dom'
import { SearchEngineBar } from 'src/components/Elements/SearchBar/SearchEngineBar'
import { Changelog } from 'src/features/changelog'
import { WindowCanvas } from './WindowCanvas'
import { WindowClock } from './WindowClock'

export const WindowPanel = () => (
  <aside
    aria-label="窗景"
    className="relative flex w-[clamp(360px,30vw,620px)] shrink-0 flex-col justify-between overflow-hidden px-8 pb-10 pt-6 text-window-fg">
    <WindowCanvas />
    <div className="pointer-events-none relative flex flex-col gap-10 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
      <div className="flex h-8 items-center gap-2">
        <Link to="/" className="text-base font-medium leading-none !text-current no-underline">
          Hackertab
        </Link>
        <Changelog />
      </div>
      <WindowClock />
    </div>
    <SearchEngineBar className="relative md:mx-0 md:w-full md:flex-none" />
  </aside>
)
