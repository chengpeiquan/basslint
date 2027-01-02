import { DocsRootLayout, type DocsRouteParams } from '@blackwork/docs'
import { docsConfig } from '../../docs.config'
import './globals.css'

const RootLayout = ({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<DocsRouteParams>
}>) => (
  <DocsRootLayout config={docsConfig} params={params}>
    {children}
  </DocsRootLayout>
)

export default RootLayout
