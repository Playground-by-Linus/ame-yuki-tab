import { IoIosClose } from 'react-icons/io'
import { Button } from 'src/components/Elements/Button/Button'

export type ListEmptyStateProps = {
  emptyStateFilters?: { key: string; label: string; onRemove: () => void }[]
  onClearFilters?: () => void
}

export const ListEmptyState = ({ emptyStateFilters = [], onClearFilters }: ListEmptyStateProps) => {
  return (
    <div className="m-auto flex w-full flex-col items-center gap-4 p-4 text-center text-base leading-6">
      <div>
        <p className="font-semibold">沒有符合的內容</p>
        <p>
          {emptyStateFilters.length > 0 ? '拿掉幾個篩選條件試試看。' : '晚點再回來看新的內容。'}
        </p>
      </div>
      {emptyStateFilters.length > 0 && (
        <div className="flex max-w-full flex-wrap justify-center gap-2">
          {emptyStateFilters.map((filter) => (
            <Button
              key={filter.key}
              size="small"
              className="max-w-full border border-tag-outline bg-chip-bg text-text-primary"
              onClick={filter.onRemove}
              endIcon={<IoIosClose aria-hidden="true" />}
            >
              <span className="sr-only">移除篩選： </span>
              <span className="min-w-0 break-words">{filter.label}</span>
            </Button>
          ))}
          {onClearFilters && (
            <Button size="small" variant="primary" onClick={onClearFilters}>
              全部清除
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
