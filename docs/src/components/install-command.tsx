'use client'

import { cn } from 'blackwork'
import { useState } from 'react'
import type { InstallOption } from '../data/home-showcase'
import { CheckIcon, CopyIcon } from './icons'

export interface InstallCommandProps {
  copiedLabel: string
  copyLabel: string
  'data-home-slot'?: 'install'
  options: InstallOption[]
}

export const InstallCommand = ({
  copiedLabel,
  copyLabel,
  'data-home-slot': slot,
  options,
}: InstallCommandProps) => {
  const [activeId, setActiveId] = useState(options[0]?.id ?? 'npm')
  const [copied, setCopied] = useState(false)

  const current = options.find((option) => option.id === activeId) ?? options[0]

  const handleCopy = async () => {
    if (!current || typeof navigator === 'undefined') return
    try {
      await navigator.clipboard.writeText(current.command)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  if (!current) return null

  return (
    <div
      data-home-slot={slot}
      className="flex w-full max-w-2xl min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs"
    >
      <div
        role="tablist"
        aria-label="Package manager"
        className="flex shrink-0 items-center border-b border-border bg-muted/40 p-1"
      >
        {options.map((option) => {
          const isActive = option.id === current.id
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveId(option.id)
                setCopied(false)
              }}
              className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                isActive
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-between gap-2 px-3.5 py-2">
        <div className="flex min-w-0 items-start gap-2 overflow-x-auto font-mono text-xs leading-5 sm:text-[13px]">
          <span
            aria-hidden="true"
            className="select-none text-muted-foreground"
          >
            $
          </span>
          <code className="whitespace-nowrap text-foreground">
            {current.command}
          </code>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? copiedLabel : copyLabel}
          title={copied ? copiedLabel : copyLabel}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {copied ? (
            <CheckIcon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <CopyIcon className="size-3.5" />
          )}
        </button>
      </div>
    </div>
  )
}
