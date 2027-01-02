// Keys
export const ANALYTICS_ENDPOINT = import.meta.env.VITE_AMPLITUDE_URL as string
export const ANALYTICS_SDK_KEY = import.meta.env.VITE_AMPLITUDE_KEY as string
export const API_ENDPOINT = import.meta.env.VITE_API_URL as string
export const LS_ANALYTICS_ID_KEY = 'hackerTabAnalyticsId'
export const FIREBASE_API_KEY = import.meta.env.VITE_FIREBASE_API_KEY as string
export const BUILD_TARGET = (import.meta.env.VITE_BUILD_TARGET as 'web' | 'extension') || 'web'
export const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN

// Meta
export const name = 'ame-yuki-tab'
export const upstreamRepository = 'https://github.com/medyo/hackertab.dev'
export const repository = 'https://github.com/Playground-by-Linus/ame-yuki-tab'
// 登入與內容仍由原作者的服務提供，條款也以原作者的為準。
export const privacyPolicyLink = 'https://www.hackertab.dev/privacy-policy'
export const termsAndConditionsLink = 'https://www.hackertab.dev/terms-and-conditions'

export const LS_PREFERENCES_KEY = 'hackerTabPrefs'
export const MAX_ITEMS_PER_CARD = 50

export type DateRangeType = {
  value: 'daily' | 'monthly' | 'weekly'
  label: string
}
export const dateRanges: DateRangeType[] = [
  { label: '今天', value: 'daily' },
  { label: '本週', value: 'weekly' },
  { label: '本月', value: 'monthly' },
]
