import { Placeholder } from './Placeholder'

export const CardPlaceholder = () => {
  return (
    <div
      className="card-shell flex snap-start flex-col overflow-hidden motion-reduce:[&_*]:animate-none"
      role="status"
      aria-label="載入中"
      aria-busy="true"
    >
      <div
        className="mb-2 hidden h-14 shrink-0 items-center border-b border-card-border md:flex"
        aria-hidden="true"
      >
        <span className="h-4 w-28 animate-pulse rounded bg-placeholder-bg" />
      </div>
      <div className="min-h-0 flex-1 overflow-hidden" aria-hidden="true">
        {Array.from({ length: 7 }, (_, index) => (
          <Placeholder key={index} />
        ))}
      </div>
    </div>
  )
}
