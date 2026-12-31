import { useEffect, useState } from 'react'
import { useUserPreferences } from 'src/stores/preferences'
import { resolveThemePreference, SYSTEM_THEME_QUERY } from 'src/utils/ThemeUtils'

/** 目前實際套用的主題；設為「跟隨系統」時會隨系統切換。 */
export const useResolvedTheme = () => {
  const theme = useUserPreferences((state) => state.theme)
  const [resolvedTheme, setResolvedTheme] = useState(() => resolveThemePreference(theme))

  useEffect(() => {
    const update = () => setResolvedTheme(resolveThemePreference(theme))
    update()
    if (theme !== 'system') return

    const mediaQuery = window.matchMedia(SYSTEM_THEME_QUERY)
    mediaQuery.addEventListener('change', update)
    return () => mediaQuery.removeEventListener('change', update)
  }, [theme])

  return resolvedTheme
}
