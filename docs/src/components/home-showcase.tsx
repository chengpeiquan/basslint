import { Button } from 'blackwork'
import Link from 'next/link'
import { getHomeShowcaseContent } from '../data/home-showcase'
import { AddonsSection } from './addons-section'
import { BottomCta } from './bottom-cta'
import { ComparisonSection } from './comparison-section'
import {
  JsonSection,
  MarkdownSection,
  StructureSection,
} from './feature-sections'
import { HeroOverview } from './hero-overview'
import { ArrowRightIcon } from './icons'
import { InstallCommand } from './install-command'
import { SiteFooter } from './site-footer'

export const HomeShowcase = ({ locale }: { locale: string }) => {
  const content = getHomeShowcaseContent(locale)
  const install = {
    copiedLabel: content.copiedLabel,
    copyLabel: content.copyLabel,
    options: content.installOptions,
  }

  return (
    <div
      data-home-slot="showcase"
      className="flex w-full min-w-0 flex-col gap-8"
    >
      <div data-home-slot="actions">
        <Button asChild size="lg" className="rounded-full px-6 shadow-sm">
          <Link href={content.cta.primaryHref}>{content.cta.primaryLabel}</Link>
        </Button>
        <Button asChild variant="ghost" size="lg" className="rounded-full px-5">
          <Link href={content.cta.secondaryHref}>
            {content.cta.secondaryLabel}
          </Link>
        </Button>
        <Button asChild variant="ghost" size="lg" className="rounded-full px-5">
          <a href={content.cta.storyHref} target="_blank" rel="noreferrer">
            <span>{content.cta.storyLabel}</span>
            <ArrowRightIcon className="size-3.5" aria-hidden="true" />
          </a>
        </Button>
      </div>
      <InstallCommand {...install} data-home-slot="install" />
      <HeroOverview content={content} />

      <div
        data-home-slot="sections"
        className="mt-16 flex w-full min-w-0 flex-col gap-24 sm:mt-24 sm:gap-32"
      >
        <StructureSection data={content.structure} />
        <MarkdownSection data={content.markdown} />
        <JsonSection data={content.json} />
        <AddonsSection data={content.addons} />
        <ComparisonSection data={content.comparison} />
        <BottomCta data={content.cta} install={install} />
        <SiteFooter variant="home" />
      </div>
    </div>
  )
}
