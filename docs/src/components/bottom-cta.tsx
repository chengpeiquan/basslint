import { Button } from 'blackwork'
import Link from 'next/link'
import type { HomeShowcaseContent } from '../data/home-showcase'
import { InstallCommand, type InstallCommandProps } from './install-command'

export const BottomCta = ({
  data,
  install,
}: {
  data: HomeShowcaseContent['cta']
  install: InstallCommandProps
}) => (
  <section className="grid w-full min-w-0 grid-cols-1 items-center gap-8 border-t border-border bg-muted/25 px-5 py-10 sm:px-10 lg:grid-cols-2 lg:gap-12 lg:p-12">
    <div className="flex max-w-xl flex-col gap-3">
      <h2 className="text-2xl font-semibold text-balance text-foreground sm:text-3xl sm:leading-tight">
        {data.title}
      </h2>
      <p className="text-base leading-7 text-pretty text-muted-foreground">
        {data.description}
      </p>
    </div>

    <div className="flex min-w-0 flex-col gap-5">
      <InstallCommand {...install} />
      <div className="flex flex-wrap gap-3">
        <Button asChild size="lg" className="rounded-full px-6 shadow-sm">
          <Link href={data.primaryHref}>{data.primaryLabel}</Link>
        </Button>
      </div>
    </div>
  </section>
)
