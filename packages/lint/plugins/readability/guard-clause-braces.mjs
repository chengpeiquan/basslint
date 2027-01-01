const wide =
  /[\p{Emoji_Presentation}\uFE0F\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE10-\uFE6F\uFF01-\uFF60\uFFE0-\uFFE6\u{20000}-\u{3FFFD}]/u
let segmenter
const directive =
  /@ts-(?:expect-error|ignore)|(?:eslint|oxlint)-disable-(?:next-)?line/u

const exceeds = (text, limit) => {
  if (!/[^ -~]/u.test(text)) return text.length > limit
  segmenter ??= new Intl.Segmenter('en', { granularity: 'grapheme' })
  let columns = 0
  for (const { segment } of segmenter.segment(text)) {
    if (segment === '\t') columns += 2 - (columns % 2)
    else if (!/^[\p{Mark}\p{Cf}]+$/u.test(segment))
      columns += wide.test(segment) ? 2 : 1
    if (columns > limit) return true
  }
  return false
}

export default {
  meta: {
    fixable: 'code',
    schema: [
      {
        type: 'object',
        properties: { maxWidth: { type: 'integer', minimum: 1 } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const { maxWidth = 60 } = context.options[0] ?? {}
    const source = context.sourceCode
    return {
      IfStatement(node) {
        const { consequent } = node
        if (consequent.type !== 'ReturnStatement') return
        const { line, column } = consequent.loc.end
        if (column * 2 <= maxWidth || node.loc.start.line !== line) return
        const end = consequent.range[1]
        const start = end - column
        const prefix = source.text.slice(start, end)
        if (!exceeds(prefix, maxWidth)) return

        context.report({
          node: consequent,
          message: `Use braces for a return guard wider than ${maxWidth} columns.`,
          fix(fixer) {
            if (
              directive.test(source.lines[line - 2]) ||
              directive.test(source.lines[line - 1])
            )
              return null
            const indent = prefix.match(/^[\t ]*/u)[0]
            const newline =
              source.text[source.lines[0].length] === '\r' ? '\r\n' : '\n'
            const space = /\s/u.test(source.text[consequent.range[0] - 1])
              ? ''
              : ' '
            return fixer.replaceText(
              consequent,
              `${space}{${newline}${indent}  ${source.getText(consequent)}${newline}${indent}}`,
            )
          },
        })
      },
    }
  },
}
