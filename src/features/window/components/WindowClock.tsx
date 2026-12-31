import clsx from 'clsx'
import { useCurrentMinute } from '../hooks/useCurrentMinute'

const DIGITS = '〇一二三四五六七八九'
const WEEKDAYS = '日一二三四五六'

/** 把 1 到 99 轉成中文數字，例如 21 變成「二十一」。 */
const toChineseNumber = (value: number) => {
  if (value < 10) return DIGITS[value]
  const tens = Math.floor(value / 10)
  return `${tens > 1 ? DIGITS[tens] : ''}十${value % 10 ? DIGITS[value % 10] : ''}`
}

export const WindowClock = ({ large = false }: { large?: boolean }) => {
  const now = useCurrentMinute()
  const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`

  return (
    <div className="flex items-start justify-between font-clock">
      <time
        dateTime={now.toISOString()}
        className={clsx('leading-none tabular-nums', large ? 'text-[128px]' : 'text-[88px]')}>
        {time}
      </time>
      <div className="flex flex-col items-start gap-3 pt-2 text-lg leading-none tracking-[0.18em] [writing-mode:vertical-rl]">
        <span>
          {toChineseNumber(now.getMonth() + 1)}月{toChineseNumber(now.getDate())}日
        </span>
        <span className="pt-10 text-base opacity-80">星期{WEEKDAYS[now.getDay()]}</span>
      </div>
    </div>
  )
}
