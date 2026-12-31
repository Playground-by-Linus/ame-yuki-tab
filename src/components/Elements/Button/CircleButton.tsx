import clsx from 'clsx'
import { Spinner } from '../Spinner'

const sizes = {
  small: 'size-8 text-base',
  medium: 'size-10 text-xl',
  large: 'size-12 text-xl',
}

const variants = {
  primary: 'bg-transparent text-text-secondary hover:bg-button-bg hover:text-text-primary',
  darkfocus: 'bg-button-focus-bg text-button-focus-fg hover:opacity-90',
}

type CircleButtonProps = {
  label?: string
  className?: string
  isLoading?: boolean
  onClick: () => void
  size?: keyof typeof sizes
  variant?: keyof typeof variants
  children: React.ReactNode
}

export const CircleButton = ({
  label,
  size = 'medium',
  variant = 'primary',
  onClick,
  isLoading,
  className,
  children,
}: CircleButtonProps) => {
  return (
    <button
      disabled={isLoading}
      aria-label={label}
      title={label}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-lg border-0 p-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        'cursor-pointer',
        'disabled:cursor-not-allowed disabled:opacity-80',
        sizes[size],
        variants[variant],
        className,
        isLoading && 'pointer-events-none'
      )}
      type="button"
      onClick={onClick}>
      {isLoading ? <Spinner size="small" /> : children}
    </button>
  )
}
