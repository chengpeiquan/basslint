import { withBlackworkDocs } from '@blackwork/docs/next'

export default withBlackworkDocs()({
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ['blackwork'],
  experimental: { cpus: 2 },
})
