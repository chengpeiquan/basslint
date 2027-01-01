import guardClauseBraces from './readability/guard-clause-braces.mjs'
import { structureRules } from './structure.mjs'

export default {
  meta: { name: 'bassist' },
  rules: {
    ...structureRules,
    'guard-clause-braces': guardClauseBraces,
  },
}
