'use client'

import type { CSSProperties } from 'react'
import type { HomeShowcaseContent } from '../data/home-showcase'
import { usePlayOnce } from './use-play-once'

const JSON_ENTRY_RE = /^(\s*)"([^"]+)":\s*"([^"]*)"(,?)$/

const getDiffBlockCounts = (
  added: number,
  removed: number,
  entries: number,
) => {
  const total = added + removed
  const ratio = entries > 0 ? Math.min(1, total / (entries * 2)) : 0
  const filled =
    total === 0 ? 0 : Math.max(2, Math.min(5, Math.round(ratio * 5)))
  const addCount =
    added === 0
      ? 0
      : removed === 0
        ? filled
        : Math.max(1, Math.min(filled - 1, Math.ceil((added / total) * filled)))
  const delCount = filled - addCount
  return { addCount, delCount, neutralCount: 5 - filled }
}

const DiffBlocks = ({
  added,
  removed,
  entries,
}: {
  added: number
  removed: number
  entries: number
}) => {
  const { addCount, delCount, neutralCount } = getDiffBlockCounts(
    added,
    removed,
    entries,
  )
  const blocks = [
    ...Array.from({ length: addCount }, () => 'add' as const),
    ...Array.from({ length: delCount }, () => 'del' as const),
    ...Array.from({ length: neutralCount }, () => 'neutral' as const),
  ]

  return (
    <span aria-hidden="true" className="inline-flex items-center gap-[3px]">
      {blocks.map((kind, index) => (
        <span
          key={index}
          className={`size-2 rounded-[2px] ${
            kind === 'add'
              ? 'diff-block-add'
              : kind === 'del'
                ? 'diff-block-del'
                : 'bg-border dark:bg-zinc-800'
          }`}
        />
      ))}
    </span>
  )
}

const JsonContent = ({
  content,
  highlightValue,
}: {
  content: string
  highlightValue: boolean
}) => {
  const match = JSON_ENTRY_RE.exec(content)
  if (!match) {
    return <span style={{ color: 'var(--json-punct)' }}>{content}</span>
  }

  const [, indent, key, value, comma] = match
  return (
    <>
      {indent}
      <span style={{ color: 'var(--json-key)' }}>&quot;{key}&quot;</span>
      <span style={{ color: 'var(--json-punct)' }}>: </span>
      <span style={{ color: 'var(--json-string)' }}>
        &quot;
        {highlightValue ? (
          <mark className="diff-word rounded-[3px] px-0.5 text-inherit">
            {value}
          </mark>
        ) : (
          value
        )}
        &quot;
      </span>
      {comma && <span style={{ color: 'var(--json-punct)' }}>{comma}</span>}
    </>
  )
}

const DiffLines = ({
  file,
  lines,
  added,
  removed,
  entries,
  highlightWordDiff,
}: {
  file: string
  lines: string[]
  added: number
  removed: number
  entries: number
  highlightWordDiff: boolean
}) => (
  <div className="diff-card min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
    <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/40 px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-950/80">
      <span className="truncate font-mono text-xs text-muted-foreground">
        {file}
      </span>
      <span className="inline-flex shrink-0 items-center gap-2 font-mono text-[11px] font-medium tabular-nums">
        <span className="diff-stat-add">+{added}</span>
        <span className="diff-stat-del">−{removed}</span>
        <DiffBlocks added={added} removed={removed} entries={entries} />
      </span>
    </div>
    <code className="diff-lines block min-w-0 py-2 font-mono text-[13px] leading-5">
      {lines.map((line, index) => {
        const diffType = line.startsWith('+')
          ? 'add'
          : line.startsWith('-')
            ? 'del'
            : undefined
        const marker = diffType === 'add' ? '+' : diffType === 'del' ? '−' : ' '
        const content = line.slice(1)

        return (
          <span
            key={line}
            data-diff={diffType}
            style={{ '--delay': `${index * 8}ms` } as CSSProperties}
            className="diff-line grid grid-cols-[1.5rem_minmax(0,1fr)]"
          >
            <span
              aria-hidden="true"
              className="diff-gutter select-none text-center text-muted-foreground/50"
            >
              {marker}
            </span>
            <span className="px-3 whitespace-pre-wrap">
              <JsonContent
                content={content}
                highlightValue={highlightWordDiff && Boolean(diffType)}
              />
            </span>
          </span>
        )
      })}
    </code>
  </div>
)

const DiffExample = ({
  data,
  stage,
}: {
  data: HomeShowcaseContent['json']
  stage: 'before' | 'after'
}) => {
  const { ref, state } = usePlayOnce()
  const lines = data[`${stage}Lines`]
  const added = lines.filter((line) => line.startsWith('+')).length
  const removed = lines.filter((line) => line.startsWith('-')).length
  const entries = lines.filter((line) => /^[ +]\s*"/.test(line)).length
  const zh = data.href.startsWith('/zh/')

  return (
    <div
      data-state={state}
      className="showcase-json grid min-w-0 gap-4 lg:contents"
    >
      <div ref={ref} className="diff-summary min-w-0">
        <p className="text-[13px] font-medium text-foreground">
          {data[`${stage}Label`]}
          <span className="ml-3 font-normal text-muted-foreground">
            {zh ? `${entries} 个词条` : `${entries} keys`}
          </span>
        </p>
        <span className="sr-only">
          {zh
            ? `新增 ${added} 行，删除 ${removed} 行。`
            : `${added} ${added === 1 ? 'line' : 'lines'} added, ${removed} ${removed === 1 ? 'line' : 'lines'} removed.`}
        </span>
        <div
          aria-hidden="true"
          className={`diff-stat mt-2 flex items-center gap-3 font-mono text-[32px] font-semibold leading-none tracking-tight tabular-nums ${
            stage === 'after' ? 'lg:justify-end' : ''
          }`}
        >
          <span className="inline-flex gap-[0.35em]">
            <span className="diff-stat-add">+{added}</span>
            <span className="diff-stat-del">−{removed}</span>
          </span>
          <DiffBlocks added={added} removed={removed} entries={entries} />
        </div>
        <p className="mt-2.5 text-sm leading-[1.75] text-muted-foreground">
          {data[`${stage}Reason`]}
        </p>
      </div>
      <DiffLines
        file={data.file}
        lines={lines}
        added={added}
        removed={removed}
        entries={entries}
        highlightWordDiff={stage === 'after'}
      />
    </div>
  )
}

export const JsonDiff = ({ data }: { data: HomeShowcaseContent['json'] }) => (
  <div className="flex min-w-0 flex-col gap-6">
    <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-border pb-4 font-mono text-[13px] text-muted-foreground">
      <code>{data.file}</code>
      {data.change}
    </p>
    <div
      id="json-diff"
      className="grid min-w-0 scroll-mt-20 gap-8 lg:grid-cols-[1fr_1.05fr_1fr] lg:grid-rows-2 lg:gap-x-10 lg:gap-y-0"
    >
      <DiffExample data={data} stage="before" />
      <DiffExample data={data} stage="after" />
    </div>
  </div>
)
