'use client'

import Link from 'next/link'
import type { HomeShowcaseContent } from '../data/home-showcase'
import { AlertIcon, ArrowRightIcon } from './icons'
import { SectionHeading, StateToggle } from './showcase-primitives'
import { usePlayOnce } from './use-play-once'

const TailwindCard = ({
  data,
}: {
  data: HomeShowcaseContent['addons']['tailwind']
}) => {
  const { ref, state, setState } = usePlayOnce()
  const before = state === 'before'

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div
        ref={ref}
        className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2 dark:border-zinc-800 dark:bg-zinc-950/80">
          <code className="font-mono text-xs text-muted-foreground">
            {data.file}
          </code>
          <StateToggle data={data} state={state} setState={setState} />
        </div>

        <div className="flex flex-1 flex-col justify-between">
          <pre className="overflow-x-auto px-4 py-5 font-mono text-[13px] leading-6">
            <code>
              <span style={{ color: 'var(--json-punct)' }}>&lt;</span>
              <span style={{ color: 'var(--json-key)' }}>button</span>
              {'\n  '}
              <span style={{ color: 'var(--json-key)' }}>className</span>
              <span style={{ color: 'var(--json-punct)' }}>=&quot;</span>
              {before ? (
                <>
                  <span style={{ color: 'var(--json-string)' }}>
                    text-sm px-4{' '}
                  </span>
                  <mark
                    className="rounded-[3px] px-1 text-inherit"
                    style={{ backgroundColor: 'var(--diff-del-word-bg)' }}
                  >
                    px-4
                  </mark>
                  <span style={{ color: 'var(--json-string)' }}> flex </span>
                  <mark
                    className="rounded-[3px] px-1 text-inherit underline decoration-wavy"
                    style={{
                      backgroundColor: 'var(--diff-del-word-bg)',
                      textDecorationColor: 'var(--diff-del-fg)',
                    }}
                  >
                    bg-primry
                  </mark>
                  <span style={{ color: 'var(--json-string)' }}>
                    {' '}
                    items-center
                  </span>
                </>
              ) : (
                <mark
                  className="rounded-[3px] px-1 text-inherit"
                  style={{
                    backgroundColor: 'var(--diff-add-bg)',
                    color: 'var(--json-string)',
                  }}
                >
                  flex items-center bg-primary px-4 text-sm
                </mark>
              )}
              <span style={{ color: 'var(--json-punct)' }}>&quot;</span>
              {'\n'}
              <span style={{ color: 'var(--json-punct)' }}>/&gt;</span>
            </code>
          </pre>

          <p
            aria-hidden={!before}
            className={`flex items-start gap-2 border-t border-border bg-muted/25 px-4 py-3 font-mono text-xs leading-5 text-muted-foreground transition-opacity duration-200 dark:border-zinc-800 ${
              before ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <AlertIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-rose-600 dark:text-rose-400"
            />
            <span className="wrap-anywhere">{data.diagnostic}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
        <p className="text-sm leading-6 text-muted-foreground">
          <span className="font-medium text-foreground">{data.title}</span>
          {' · '}
          {data.description}
        </p>
        <Link
          href={data.href}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <span>{data.linkLabel}</span>
          <ArrowRightIcon className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

const ReadabilityCard = ({
  data,
}: {
  data: HomeShowcaseContent['addons']['readability']
}) => {
  const { ref, state, setState } = usePlayOnce()
  const before = state === 'before'

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div
        ref={ref}
        className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2 dark:border-zinc-800 dark:bg-zinc-950/80">
          <code className="font-mono text-xs text-muted-foreground">
            {data.file}
          </code>
          <StateToggle data={data} state={state} setState={setState} />
        </div>

        <div className="flex flex-1 flex-col justify-between">
          <div className="py-4 font-mono text-[13px] leading-6">
            <div className="px-4 text-muted-foreground">
              if (!value) return []
            </div>
            {before ? (
              <div
                className="px-4 whitespace-pre-wrap"
                style={{ backgroundColor: 'var(--diff-del-bg)' }}
              >
                if (fragments.length === 1) return toKeywordParts(value,
                keyword)
              </div>
            ) : (
              <div
                className="px-4 whitespace-pre"
                style={{ backgroundColor: 'var(--diff-add-bg)' }}
              >
                {
                  'if (fragments.length === 1) {\n  return toKeywordParts(value, keyword)\n}'
                }
              </div>
            )}
          </div>

          <p
            aria-hidden={!before}
            className={`flex items-start gap-2 border-t border-border bg-muted/25 px-4 py-3 font-mono text-xs leading-5 text-muted-foreground transition-opacity duration-200 dark:border-zinc-800 ${
              before ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <AlertIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-rose-600 dark:text-rose-400"
            />
            <span className="wrap-anywhere">{data.diagnostic}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
        <p className="text-sm leading-6 text-muted-foreground">
          <span className="font-medium text-foreground">{data.title}</span>
          {' · '}
          {data.description}
        </p>
        <Link
          href={data.href}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <span>{data.linkLabel}</span>
          <ArrowRightIcon className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

export const AddonsSection = ({
  data,
}: {
  data: HomeShowcaseContent['addons']
}) => (
  <section
    id="addons"
    className="flex w-full min-w-0 scroll-mt-24 flex-col gap-6 sm:gap-8"
  >
    <SectionHeading number="04" data={data} />

    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <ReadabilityCard data={data.readability} />
      <TailwindCard data={data.tailwind} />
    </div>
  </section>
)
