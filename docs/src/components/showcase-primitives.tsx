import type { PlayState } from './use-play-once'

export const StateToggle = ({
  data,
  state,
  setState,
}: {
  data: { label: string; beforeLabel: string; afterLabel: string }
  state: PlayState
  setState: (state: PlayState) => void
}) => (
  <div
    role="group"
    aria-label={data.label}
    className="inline-flex rounded-lg border border-border bg-muted/40 p-1"
  >
    {(['before', 'after'] as const).map((stage) => (
      <button
        key={stage}
        type="button"
        aria-pressed={state === stage}
        onClick={() => setState(stage)}
        className="rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs"
      >
        {data[`${stage}Label`]}
      </button>
    ))}
  </div>
)

export const DiffStat = ({ lines }: { lines: string[] }) => {
  const additions = lines.filter((line) => line.startsWith('+')).length
  const removals = lines.filter((line) => line.startsWith('-')).length
  return (
    <span className="inline-flex gap-[0.4em] font-mono">
      <span>
        <span className="text-emerald-700 dark:text-emerald-400">+</span>
        {additions}
      </span>
      <span>
        <span className="text-rose-700 dark:text-rose-400">−</span>
        {removals}
      </span>
    </span>
  )
}

export const SectionHeading = ({
  number,
  data,
}: {
  number: string
  data: { description: string; label?: string; title: string }
}) => (
  <header className="flex w-full min-w-0 flex-col gap-3 border-t border-border pt-5">
    <p className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
      <span className="font-mono font-semibold text-muted-foreground">
        {number}
      </span>
      {data.label}
    </p>
    <h2 className="max-w-2xl text-2xl font-semibold text-balance text-foreground sm:text-3xl sm:leading-tight">
      {data.title}
    </h2>
    <p className="max-w-2xl text-base leading-7 text-pretty text-muted-foreground">
      {data.description}
    </p>
  </header>
)
