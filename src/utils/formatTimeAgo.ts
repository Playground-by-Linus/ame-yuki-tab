import { format, register } from 'timeago.js'
import zhTW from 'timeago.js/lib/lang/zh_TW'

register('zh_TW', zhTW)

/** 「3 小時前」這類相對時間；日期無效時回傳空字串。 */
export const formatTimeAgo = (date: Date) =>
  Number.isNaN(date.getTime()) ? '' : format(date, 'zh_TW')
