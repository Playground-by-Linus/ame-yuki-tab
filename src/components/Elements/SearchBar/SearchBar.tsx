import { clsx } from 'clsx'
import React, { useEffect, useRef } from 'react'
import { twMerge } from 'tailwind-merge'

type SearchBarProps = {
  className?: string
  iconStart?: React.ReactNode
  placeholder: string
  inputClassName?: string
  onSubmit?: (keyword: string) => void
  onChange?: (keyword: string) => void
}
export const SearchBar = ({
  className,
  iconStart,
  placeholder,
  onChange,
  onSubmit,
  inputClassName,
}: SearchBarProps) => {
  const keywordsInputRef = useRef<HTMLInputElement | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const target = e.target as typeof e.target & {
      keyword: { value: string }
    }

    onSubmit?.(target.keyword.value)
  }

  useEffect(() => {
    keywordsInputRef.current?.focus()
  }, [])

  return (
    <form
      className={twMerge(
        'relative order-3 flex w-full items-center transition-[opacity,transform,visibility] duration-300 md:order-none md:mx-auto md:w-auto md:flex-1',
        className
      )}
      onSubmit={handleSubmit}>
      {iconStart}
      <input
        ref={keywordsInputRef}
        type="text"
        name="keyword"
        onChange={(e) => onChange?.(e.target.value)}
        className={clsx(
          'h-12 w-full rounded-none border-0 border-b border-current/35 bg-transparent pl-9 pr-2 text-base text-current outline-none transition-colors duration-200 placeholder:text-current placeholder:opacity-75 focus:border-current',
          inputClassName
        )}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
      />
    </form>
  )
}
