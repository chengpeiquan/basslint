'use client'

import type { CSSProperties } from 'react'
import type { HomeShowcaseContent } from '../data/home-showcase'
import { AlertIcon, FileIcon, FolderIcon } from './icons'
import { StateToggle } from './showcase-primitives'
import { usePlayOnce } from './use-play-once'

export const StructureCompare = ({
  data,
}: {
  data: HomeShowcaseContent['structure']
}) => {
  const { ref, state, setState } = usePlayOnce()
  const { beforeItems, afterItems } = data
  const before = state === 'before'

  return (
    <div
      ref={ref}
      data-state={state}
      className="showcase-tree min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm lg:col-span-7"
      style={
        {
          '--before-count': beforeItems.length,
          '--after-count': afterItems.length,
        } as CSSProperties
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
        <code className="text-sm text-muted-foreground">{data.root}</code>
        <StateToggle data={data} state={state} setState={setState} />
      </div>
      <div className="grid">
        <ul className="relative col-start-1 row-start-1 my-3 font-mono text-xs lg:text-sm">
          {afterItems.map(({ name, isDir, nested }, afterIndex) => {
            const beforeIndex = beforeItems.findIndex(
              (item) => item.name === name,
            )
            const Icon = isDir ? FolderIcon : FileIcon
            return (
              <li
                key={name}
                aria-hidden={isDir && before}
                style={
                  {
                    '--before-index': isDir ? afterIndex : beforeIndex,
                    '--after-index': afterIndex,
                  } as CSSProperties
                }
                className={`absolute inset-x-0 top-0 flex items-center gap-2 px-4 ${
                  isDir
                    ? 'tree-folder bg-emerald-500/12 font-medium text-emerald-900 dark:text-emerald-100'
                    : nested
                      ? 'tree-nested bg-rose-500/10'
                      : ''
                }`}
              >
                <Icon aria-hidden="true" className="size-3.5 opacity-70" />
                {name}
              </li>
            )
          })}
        </ul>
        <p
          aria-hidden={!before}
          className="col-start-1 row-start-1 flex items-start gap-2 self-end border-t border-border bg-muted/25 px-4 py-3 font-mono text-xs leading-5 text-muted-foreground"
        >
          <AlertIcon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-rose-600 dark:text-rose-400"
          />
          <span className="wrap-anywhere">{data.diagnostic}</span>
        </p>
      </div>
    </div>
  )
}
