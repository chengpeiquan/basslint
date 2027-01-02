import Link from 'next/link'
import type { HomeShowcaseContent } from '../data/home-showcase'
import { ArrowRightIcon } from './icons'
import { MarkdownCompare } from './markdown-compare'
import { JsonDiff } from './json-diff'
import { SectionHeading } from './showcase-primitives'
import { StructureCompare } from './structure-compare'

const FeatureCopy = ({
  className = 'sm:relative sm:[&>a]:absolute sm:[&>a]:top-3 sm:[&>a]:right-0',
  data,
  number,
}: {
  className?: string
  data: HomeShowcaseContent['structure' | 'markdown' | 'json']
  number: string
}) => (
  <div className={`flex min-w-0 flex-col gap-3 ${className}`}>
    <SectionHeading number={number} data={data} />
    <Link
      href={data.href}
      className="mt-2 inline-flex w-fit items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {data.linkLabel}
      <ArrowRightIcon className="size-3.5" aria-hidden="true" />
    </Link>
  </div>
)

export const StructureSection = ({
  data,
}: {
  data: HomeShowcaseContent['structure']
}) => (
  <section
    id="structure"
    className="grid min-w-0 scroll-mt-24 grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
  >
    <FeatureCopy number="01" data={data} className="lg:col-span-5" />
    <StructureCompare data={data} />
  </section>
)

export const MarkdownSection = ({
  data,
}: {
  data: HomeShowcaseContent['markdown']
}) => (
  <section
    id="markdown"
    className="grid min-w-0 scroll-mt-24 grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
  >
    <FeatureCopy number="02" data={data} className="lg:order-2 lg:col-span-5" />
    <MarkdownCompare data={data} />
  </section>
)

export const JsonSection = ({
  data,
}: {
  data: HomeShowcaseContent['json']
}) => (
  <section id="json" className="flex min-w-0 scroll-mt-24 flex-col gap-8">
    <FeatureCopy number="03" data={data} />
    <JsonDiff data={data} />
  </section>
)
