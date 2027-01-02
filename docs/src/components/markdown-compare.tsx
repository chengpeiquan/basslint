'use client'

import type { CSSProperties } from 'react'
import type { HomeShowcaseContent } from '../data/home-showcase'
import { StateToggle } from './showcase-primitives'
import { usePlayOnce } from './use-play-once'

export const MarkdownCompare = ({
  data,
}: {
  data: HomeShowcaseContent['markdown']
}) => {
  const { ref, state, setState } = usePlayOnce()
  const [prefix, suffix] = data.countLabel.split('{count}')
  const paragraph = data.segments.map(({ kind, text, order }, index) =>
    kind === 'space' ? (
      <span
        key={index}
        style={{ '--delay': `${order * 25}ms` } as CSSProperties}
      />
    ) : (
      text
    ),
  )

  return (
    <div
      ref={ref}
      data-state={state}
      className="showcase-markdown min-w-0 divide-y divide-border overflow-hidden rounded-xl border border-border lg:col-span-7"
    >
      <div
        lang="zh-CN"
        className="grid px-5 py-6 text-[17px] leading-[2] sm:px-7 lg:text-[20px]"
      >
        <p className="sr-only">
          {data.segments.map(({ text }) => text).join('')}
        </p>
        <p aria-hidden="true" className="invisible col-start-1 row-start-1">
          {paragraph}
        </p>
        <p aria-hidden="true" className="col-start-1 row-start-1">
          {paragraph}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <span className="text-sm text-muted-foreground">
          {prefix}
          <span className="font-mono text-[28px] leading-none text-foreground">
            {data.spaceCount}
          </span>
          {suffix}
        </span>
        <StateToggle data={data} state={state} setState={setState} />
      </div>
    </div>
  )
}
