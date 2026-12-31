import { AiFillBug } from 'react-icons/ai'
import { WiRefresh } from 'react-icons/wi'
import { isChunkLoadError, reloadApp } from 'src/utils/chunkLoadRecovery'

type AppErrorBoundaryProps = {
  error: unknown
  resetError: () => void
}
export const AppErrorBoundary = ({ error, resetError }: AppErrorBoundaryProps) => {
  const needsReload = isChunkLoadError(error)

  return (
    <div className="mx-auto flex h-screen max-w-4xl flex-col items-center justify-center text-text-primary">
      <AiFillBug size={64} />
      <p>{needsReload ? '頁面需要重新整理' : '頁面載入時發生問題'}</p>
      <p>
        {needsReload
          ? '可能有新版本，重新載入後就能繼續。'
          : '請再試一次，如果還是不行就重新整理。'}
      </p>
      <button
        className="inline-flex cursor-pointer items-center rounded-2xl border border-card-border bg-card-bg px-4 py-2 text-text-primary"
        onClick={needsReload ? reloadApp : resetError}>
        <WiRefresh size={32} className="align-middle" /> {needsReload ? '重新載入' : '再試一次'}
      </button>
    </div>
  )
}
