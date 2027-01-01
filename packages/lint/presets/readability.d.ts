export interface GuardClauseBracesOptions {
  /** Positive display columns through the return statement, including indentation. Default: 60. */
  maxWidth?: number
}

/** Opt-in single-line return guards plus native multi-line braces. */
declare const preset: {
  jsPlugins: ['@bassist/lint/plugin']
  rules: {
    'bassist/guard-clause-braces': ['error', { maxWidth: 60 }]
    curly: ['error', 'multi-line']
  }
}
export default preset
