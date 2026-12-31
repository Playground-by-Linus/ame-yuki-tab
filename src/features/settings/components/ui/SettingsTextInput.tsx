import clsx from 'clsx'

type SettingsTextInputProps = React.InputHTMLAttributes<HTMLInputElement>

export const SettingsTextInput = ({ className, ...props }: SettingsTextInputProps) => (
  <input
    className={clsx(
      'w-full flex-1 rounded-lg border border-border bg-transparent px-3 py-2 text-sm text-text-primary outline-none focus:border-primary',
      className
    )}
    {...props}
  />
)
