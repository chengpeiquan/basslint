import {
  DocsPage,
  generateMetadata as metadata,
  generateStaticParams as paths,
} from '@blackwork/docs'
import { notFound } from 'next/navigation'
import { docsConfig } from '../../../docs.config'

type PageProps = { params: Promise<{ slug?: string[] }> }
const options = { config: docsConfig, rootDir: '.' }
export const dynamicParams = false
export const generateStaticParams = async () =>
  (await paths(options)).map(({ slug }) => ({ slug: slug ?? [] }))
export const generateMetadata = ({ params }: PageProps) =>
  metadata({ ...options, params })

const Page = async ({ params }: PageProps) => {
  const { slug } = await params
  const lang = slug?.[0] === 'zh' ? 'zh-CN' : 'en-US'
  const page = await DocsPage({ ...options, params, onNotFound: notFound })

  return (
    <div lang={lang} className="contents">
      {page}
    </div>
  )
}

export default Page
