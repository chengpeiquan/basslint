import Link from 'next/link'
import type { HomeShowcaseContent } from '../data/home-showcase'
import { DiffStat } from './showcase-primitives'

const OxcBoltIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M7.5 8 4 12l3.5 4" />
    <path d="M16.5 8 20 12l-3.5 4" />
    <path
      d="M13 6.5 10.2 12h3.6L11 17.5"
      className="stroke-amber-500 dark:stroke-amber-400"
    />
  </svg>
)

const LayerTreeIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <rect x="3.5" y="4" width="6" height="4.5" rx="1.25" />
    <path d="M6.5 8.5v8.5a1.5 1.5 0 0 0 1.5 1.5h3.5" />
    <path d="M6.5 13h5" />
    <rect
      x="11.5"
      y="10.75"
      width="9"
      height="4.5"
      rx="1.25"
      className="stroke-indigo-500 dark:stroke-indigo-400"
    />
    <rect x="11.5" y="16.25" width="9" height="4.25" rx="1.25" />
  </svg>
)

const CjkSpacingIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M4 7.5h6.5" />
    <path d="M7.25 5.5v2" />
    <path d="M9.5 7.5c-.6 3.5-2.4 6.5-5.2 8.5" />
    <path d="M5.4 10.2c1.2 2.4 2.8 4.4 4.8 5.8" />
    <path
      d="M12.75 6v12"
      strokeDasharray="2 2.5"
      className="stroke-emerald-500 dark:stroke-emerald-400"
    />
    <path d="M15.5 17 18 7l2.5 10" />
    <path d="M16.3 14h3.4" />
  </svg>
)

const JsonSortIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M8 5.5a2 2 0 0 0-2 2v2.75a1.75 1.75 0 0 1-1.5 1.75A1.75 1.75 0 0 1 6 13.75v2.75a2 2 0 0 0 2 2" />
    <path d="M16 5.5a2 2 0 0 1 2 2v2.75a1.75 1.75 0 0 0 1.5 1.75A1.75 1.75 0 0 0 18 13.75v2.75a2 2 0 0 1-2 2" />
    <path d="M10 9.5h4" />
    <path d="M10 12.5h4" className="stroke-sky-500 dark:stroke-sky-400" />
    <path d="M10 15.5h2.5" />
  </svg>
)

interface OverviewItem {
  Icon: ({ className }: { className?: string }) => React.JSX.Element
  dotClass: string
  href: string
  iconSize: string
  key: string
  label: string
  previous?: React.JSX.Element
  starClass: string
  value: React.ReactNode
}

const ConstellationCanopy = ({ items }: { items: OverviewItem[] }) => (
  <div className="relative h-28 w-full sm:h-32">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-6 -bottom-6 h-28 rounded-full bg-radial from-foreground/[0.08] via-foreground/[0.03] to-transparent blur-xl dark:from-white/[0.09] dark:via-white/[0.03]"
    />

    <svg
      aria-hidden="true"
      viewBox="0 0 560 128"
      fill="none"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full text-foreground/15 dark:text-white/15"
    >
      <path
        d="M 68 82 L 198 40 L 342 58 L 496 32"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <path
        d="M 68 82 L 140 128 M 198 40 L 240 128 M 342 58 L 330 128 M 496 32 L 430 128"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.45"
        strokeDasharray="2 5"
      />
    </svg>

    {items.map(({ href, key, label, Icon, starClass, iconSize }) => (
      <Link
        key={key}
        href={href}
        aria-label={label}
        title={label}
        className={`absolute z-10 flex items-center justify-center rounded-2xl border border-border/80 bg-card/95 text-foreground shadow-md backdrop-blur-sm transition-all duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:border-zinc-700/80 dark:bg-zinc-900/95 ${starClass}`}
      >
        <Icon className={iconSize} />
      </Link>
    ))}
  </div>
)

export const HeroOverview = ({ content }: { content: HomeShowcaseContent }) => {
  const { overview, structure, markdown, json } = content
  const files = structure.beforeItems.filter((item) => !item.isDir).length
  const folders = structure.afterItems.filter((item) => item.isDir).length
  const zh = json.href.startsWith('/zh/')

  const items: OverviewItem[] = [
    {
      href: overview.guideHref,
      key: 'oxc',
      label: overview.codeLabel,
      value: 'Oxc',
      Icon: OxcBoltIcon,
      dotClass: 'bg-amber-500 dark:bg-amber-400',
      starClass:
        'left-[7%] top-[44%] size-12 -rotate-12 hover:rotate-0 hover:-translate-y-1.5 hover:border-amber-500/50 sm:size-13',
      iconSize: 'size-5 sm:size-6',
    },
    {
      href: '#structure',
      key: 'structure',
      label: overview.structureLabel,
      value: `${files} → ${folders}`,
      Icon: LayerTreeIcon,
      dotClass: 'bg-indigo-500 dark:bg-indigo-400',
      starClass:
        'left-[30%] top-[10%] size-13 -rotate-4 hover:rotate-0 hover:-translate-y-1.5 hover:border-indigo-500/50 sm:size-15',
      iconSize: 'size-6 sm:size-7',
    },
    {
      href: '#markdown',
      key: 'markdown',
      label: overview.markdownLabel,
      value: `+${markdown.spaceCount}`,
      Icon: CjkSpacingIcon,
      dotClass: 'bg-emerald-500 dark:bg-emerald-400',
      starClass:
        'left-[56%] top-[24%] size-13 rotate-5 hover:rotate-0 hover:-translate-y-1.5 hover:border-emerald-500/50 sm:size-14',
      iconSize: 'size-6',
    },
    {
      href: '#json',
      key: 'json',
      label: overview.jsonLabel,
      previous: <DiffStat lines={json.beforeLines} />,
      value: <DiffStat lines={json.afterLines} />,
      Icon: JsonSortIcon,
      dotClass: 'bg-sky-500 dark:bg-sky-400',
      starClass:
        'right-[6%] top-[4%] size-12 rotate-10 hover:rotate-0 hover:-translate-y-1.5 hover:border-sky-500/50 sm:size-13',
      iconSize: 'size-5 sm:size-6',
    },
  ]

  return (
    <div
      data-home-slot="visual"
      className="relative mx-auto flex w-full max-w-xl min-w-0 flex-col"
    >
      <ConstellationCanopy items={items} />

      {/* Guarded project CLI card underneath */}
      <div className="relative z-10 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-border/70 bg-muted/40 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <span aria-hidden="true" className="text-foreground/60">
              $
            </span>
            <span className="font-medium text-foreground">basslint</span>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-emerald-500"
            />
            {zh ? '全部通过' : 'all passing'}
          </span>
        </div>

        <ul className="divide-y divide-border/60 dark:divide-zinc-800/80">
          {items.map(({ href, key, label, value, previous, dotClass }) => (
            <li key={key}>
              <Link
                href={href}
                className="group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-muted/35 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`size-2 shrink-0 rounded-full ${dotClass}`}
                  />
                  <div className="flex min-w-0 flex-col">
                    <span className="font-mono text-xs font-medium text-foreground">
                      {key}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {label}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-baseline gap-2 font-mono">
                  {previous && (
                    <del className="text-xs text-muted-foreground/70 line-through">
                      {previous}
                    </del>
                  )}
                  <span className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                    {value}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
