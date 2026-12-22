import { readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, relative, resolve, sep } from 'node:path'
import jsTokens from 'js-tokens'

const layers = { component: 'components', hook: 'hooks', util: 'utils' }
const layerNames = {
  component: ['components', 'modals', 'dialogs', 'widgets', 'ui'],
  hook: ['hooks', 'composables'],
  util: ['utils', 'helpers'],
}
const businessDirectories = new Set([
  'store',
  'stores',
  'query',
  'queries',
  'models',
  'services',
  'config',
  'i18n',
])

const directoryRole = (segments, aliases, custom, strict) => {
  for (const segment of segments.toReversed()) {
    const name = segment.replace(/^-/, '')
    for (const type of Object.keys(layers)) {
      const names = custom?.[type] ? [custom[type]] : layerNames[type]
      if (names.includes(name) || aliases?.[type]?.includes(name)) return type
    }
    if (!strict && businessDirectories.has(name)) return 'business'
  }
  return undefined
}

const hook = /^use[A-Z]/
const wrappers = new Set([
  'memo',
  'forwardRef',
  'defineComponent',
  'component$',
])
const functions = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
])

const containsJsx = (node, keys) => {
  if (!node) return false
  if (node.type === 'JSXElement' || node.type === 'JSXFragment') return true
  return keys[node.type]?.some((key) => {
    const child = node[key]
    return Array.isArray(child)
      ? child.some((item) => containsJsx(item, keys))
      : containsJsx(child, keys)
  })
}

const classify = (id, value, keys) => {
  if (!value) return undefined
  const { name } = id
  const pascal = /^[A-Z]/.test(name)
  if (functions.has(value.type)) {
    if (hook.test(name)) return 'hook'
    const annotation = id.typeAnnotation?.typeAnnotation?.typeName
    const typed = ['FC', 'FunctionComponent'].includes(
      annotation?.right?.name ?? annotation?.name,
    )
    return pascal && (typed || containsJsx(value.body, keys))
      ? 'component'
      : 'util'
  }
  if (pascal && value.type === 'CallExpression') {
    const { callee } = value
    if (
      wrappers.has(callee.name ?? callee.property?.name) ||
      containsJsx(value, keys)
    ) {
      return 'component'
    }
  }
  return undefined
}

const unwrap = (value) => {
  while (
    value?.type === 'TSAsExpression' ||
    value?.type === 'TSSatisfiesExpression'
  ) {
    value = value.expression
  }
  return value
}

const compoundComponent = (expression, components) => {
  const value = unwrap(expression)
  if (value?.type === 'Identifier') return components.has(value.name)
  if (value?.type === 'ObjectExpression') {
    return value.properties.some((property) =>
      compoundComponent(property.value, components),
    )
  }
  return (
    value?.type === 'CallExpression' &&
    value.callee.object?.name === 'Object' &&
    value.callee.property?.name === 'assign' &&
    compoundComponent(value.arguments[0], components)
  )
}

const normalizedName = (name) => name.replace(/[-_]/g, '').toLowerCase()

const collectUnits = (program, keys, filename) => {
  const units = []
  const compounds = []
  const named = new Set()
  const stem = filename && normalizedName(filename.split('.')[0])
  let matchingName
  let defaultName
  const add = (id, value, exported) => {
    if (id?.type !== 'Identifier') return
    const type = classify(id, unwrap(value), keys)
    if (type) units.push({ node: id, type })
    else if (filename && /^[A-Z]/.test(id.name)) compounds.push({ id, value })
    if (exported) named.add(id.name)
  }
  for (const statement of program.body) {
    const isDefault = statement.type === 'ExportDefaultDeclaration'
    const exported = statement.type === 'ExportNamedDeclaration'
    const declaration =
      isDefault || exported ? statement.declaration : statement
    if (exported && !statement.source && statement.exportKind !== 'type') {
      for (const specifier of statement.specifiers) {
        if (specifier.exportKind === 'type') continue
        if (specifier.exported.name === 'default') {
          defaultName = specifier.local.name
          continue
        }
        named.add(specifier.local.name)
        const alias = specifier.exported.name ?? specifier.exported.value
        if (stem && normalizedName(alias) === stem)
          matchingName = specifier.local.name
      }
    }
    if (!declaration) continue
    if (isDefault) defaultName = declaration.name ?? declaration.id?.name
    if (declaration.type === 'VariableDeclaration') {
      for (const { id, init } of declaration.declarations)
        add(id, init, exported)
    } else if (declaration.type === 'FunctionDeclaration') {
      add(declaration.id, declaration, exported)
    }
  }
  if (!filename) return { units }
  const components = new Set(
    units
      .filter(({ type }) => type === 'component')
      .map(({ node }) => node.name),
  )
  for (const { id, value } of compounds) {
    if (compoundComponent(value, components))
      units.push({ node: id, type: 'component' })
  }
  const exported = units.filter(({ node }) => named.has(node.name))
  const main =
    units.find(({ node }) => node.name === defaultName) ??
    exported.find(({ node }) => node.name === matchingName) ??
    exported.find(({ node }) => normalizedName(node.name) === stem) ??
    exported.find(({ type }) => type === 'component') ??
    exported.find(({ type }) => type === 'hook') ??
    exported[0]
  return { units, main }
}

const codeLines = (source) => {
  let count = 0
  let last = 0
  for (const { loc } of source.getTokens(source.ast)) {
    for (
      let line = Math.max(last + 1, loc.start.line);
      line <= loc.end.line;
      line++
    ) {
      if (source.lines[line - 1].trim()) count++
    }
    last = loc.end.line
  }
  return count
}

const checkLargeFile = (context, program, { maxLines = 300 }) => {
  const source = context.sourceCode
  if (source.lines.length <= maxLines) return
  const lines = codeLines(source)
  if (lines <= maxLines) return
  const { units } = collectUnits(program, source.visitorKeys)
  const component = units.find(({ type }) => type === 'component')
  if (!component || units.length < 2) return
  const counts = { component: 0, hook: 0, util: 0 }
  for (const { type } of units) counts[type]++
  const groups = Object.keys(counts).filter((type) => counts[type])
  const summary = groups.map((type) => {
    const label = type === 'util' ? 'utility function' : type
    return `${counts[type]} ${label}${counts[type] === 1 ? '' : 's'}`
  })
  const targets = groups.filter(
    (type) => type !== 'component' || counts.component > 1,
  )
  context.report({
    node: component.node,
    message: `${lines} lines with ${summary.join(', ')}. Split out related code into ${targets.map((type) => layers[type]).join(' / ')}.`,
  })
}

const candidate = (name, ignore) => {
  return (
    /\.(?:[cm]?[jt]s|[jt]sx)$/.test(name) &&
    !/^(?:index\.|.*\.(?:test|spec|d)\.)/.test(name) &&
    !ignore.includes(name)
  )
}

const siblingType = (name, text) => {
  if (hook.test(name) || /^use-/.test(name)) return 'hook'
  if (
    /\.[jt]sx$/.test(name) &&
    (/^[A-Z]/.test(name) ||
      /<[a-zA-Z>]|\b(?:FC|FunctionComponent)\b/.test(text))
  )
    return 'component'
  return 'util'
}

const readSibling = (directory, name) => {
  let text
  try {
    text = readFileSync(resolve(directory, name), 'utf8')
  } catch {
    return undefined
  }
  const tokens = jsTokens(text, { jsx: /\.[jt]sx$/.test(name) })
  let code = ''
  for (const token of tokens) {
    code += token.type.endsWith('Comment')
      ? token.value.replace(/[^\r\n\u2028\u2029]/gu, ' ')
      : token.value
  }
  if (
    !/\bexport\s+(?:default\b|function\b|async\b|const\b|let\b|var\b|\{)/.test(
      code,
    )
  )
    return undefined
  if (
    !/\bfunction\b|=>|\b(?:memo|forwardRef|defineComponent|component\$)\s*\(/.test(
      code,
    )
  )
    return undefined
  return {
    type: siblingType(name, code),
    lines: code.split(/[\r\n\u2028\u2029]/u).filter((line) => line.trim())
      .length,
  }
}

const directories = new Map()

const siblings = (directory, ignore, max) => {
  const key = JSON.stringify([directory, ignore, max])
  if (directories.has(key)) return directories.get(key)
  const files = new Map()
  let entries
  try {
    entries = readdirSync(directory, { withFileTypes: true })
  } catch {
    return files
  }
  const names = entries.filter(
    (entry) => entry.isFile() && candidate(entry.name, ignore),
  )
  if (names.length > max) {
    for (const { name } of names) {
      const sibling = readSibling(directory, name)
      if (sibling) files.set(name, sibling)
    }
  }
  directories.set(key, files)
  setImmediate(() => {
    directories.delete(key)
  })
  return files
}

const checkDirectory = (
  context,
  program,
  {
    max = 8,
    minLines = 60,
    fileLines = 100,
    directoryLines = 400,
    ignore = [],
    aliases,
    ignoreDirectories = [],
    layers: custom,
  },
  strict,
) => {
  const path = resolve(context.cwd, context.filename)
  const directory = dirname(path)
  const name = basename(path)
  const source = context.sourceCode
  if (!strict && (!candidate(name, ignore) || source.lines.length < minLines))
    return
  const segments = relative(context.cwd, directory).split(sep)
  if (!strict && segments.some((part) => ignoreDirectories.includes(part)))
    return
  const role = directoryRole(segments, aliases, custom, strict)
  if (role === 'business') return
  const { main: unit } = collectUnits(program, source.visitorKeys, name)
  if (!unit || role === unit.type) return
  const target = custom?.[unit.type] ?? layers[unit.type]
  if (strict) {
    context.report({ node: unit.node, message: `Move ${name} to ${target}/.` })
    return
  }
  const files = siblings(directory, ignore, max)
  const count = files.size + Number(!files.has(name))
  if (count <= max) return
  const lines = codeLines(source)
  if (lines < minLines) return
  let total = lines
  let mixed = false
  for (const [file, sibling] of files) {
    if (file === name) continue
    total += sibling.lines
    if (sibling.type !== unit.type) mixed = true
  }
  if (!mixed || (lines < fileLines && total < directoryLines)) return
  context.report({
    node: unit.node,
    message: `${count} mixed source files in ${basename(directory)}/ (${total} lines total, max ${max} files). Group ${name} (${lines} lines) by responsibility, e.g. in ${target}/.`,
  })
}

const rule = (check, properties) => {
  return {
    meta: {
      schema: [{ type: 'object', properties, additionalProperties: false }],
    },
    create: (context) => ({
      Program: (program) => check(context, program, context.options[0] ?? {}),
    }),
  }
}

const limit = { type: 'integer', minimum: 1 }
const names = { type: 'array', items: { type: 'string', minLength: 1 } }
const aliases = {
  type: 'object',
  properties: { component: names, hook: names, util: names },
  additionalProperties: false,
}

export default {
  meta: { name: 'bassist' },
  rules: {
    'no-unlayered-large-file': rule(checkLargeFile, { maxLines: limit }),
    'no-flat-directory': rule(checkDirectory, {
      max: limit,
      minLines: limit,
      fileLines: limit,
      directoryLines: limit,
      ignore: names,
      ignoreDirectories: names,
      aliases,
    }),
    'layer-directory': rule(
      (context, program, options) => {
        checkDirectory(context, program, options, true)
      },
      {
        aliases,
        layers: { type: 'object', additionalProperties: { type: 'string' } },
      },
    ),
  },
}
