import { useMediaQuery } from 'react-responsive'
import { useLocation } from 'react-router-dom'
import { useUserPreferences } from 'src/stores/preferences'

/** 視窗達到這個寬度，主畫面左側才放得下窗景。 */
export const WINDOW_PANEL_MIN_WIDTH = 1024

/** 只有首頁的分欄版面會在左側顯示窗景；勿擾模式另有全頁窗景。 */
export const useWindowPanelVisible = () => {
  const isWideEnough = useMediaQuery({ minWidth: WINDOW_PANEL_MIN_WIDTH })
  const { pathname } = useLocation()
  const { layout, isDNDModeActive } = useUserPreferences()

  return isWideEnough && pathname === '/' && layout === 'cards' && !isDNDModeActive()
}
