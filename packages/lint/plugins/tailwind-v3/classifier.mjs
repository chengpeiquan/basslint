import { statSync } from 'node:fs'
import { resolveTailwindProject } from './project.mjs'

const projects = new Map()

const signatureOf = (rules, candidate) => {
  const declarations = []
  const properties = new Set()
  for (const [, rule] of rules) {
    rule.walkDecls((decl) => {
      const scope = []
      let matched = false
      for (let current = decl.parent; current; current = current.parent) {
        if (current.type === 'atrule')
          scope.push([current.name, current.params])
        if (current.type !== 'rule') continue
        if (current.selector.includes(candidate)) matched = true
        scope.push(current.selector.replaceAll(candidate, '&'))
      }
      if (!matched) return
      declarations.push(
        JSON.stringify([scope, decl.prop, Boolean(decl.important)]),
      )
      properties.add(decl.prop)
    })
  }
  if (!declarations.length) return null
  return {
    key: JSON.stringify(declarations.sort()),
    properties: [...properties].join(', '),
  }
}

const loadContext = (require, config) => {
  const loadConfig = require('tailwindcss/loadConfig')
  const resolveConfig = require('tailwindcss/resolveConfig')
  const { createContext } = require('tailwindcss/lib/lib/setupContextUtils')
  const { generateRules } = require('tailwindcss/lib/lib/generateRules')
  const escape = require('tailwindcss/lib/util/escapeClassName').default
  const loaded = loadConfig(config)
  const context = createContext(resolveConfig(loaded.default ?? loaded))
  return { context, generateRules, escape }
}

const createClassifier = (require, config) => {
  const { context, generateRules, escape } = loadContext(require, config)
  const cache = new Map()
  return (name) => {
    if (cache.has(name)) return cache.get(name)
    const rules = generateRules([name], context)
    const signature = rules.length
      ? signatureOf(rules, `.${escape(name)}`)
      : null
    if (cache.size >= 20000) cache.delete(cache.keys().next().value)
    cache.set(name, signature)
    return signature
  }
}

const modified = (file) => statSync(file, { throwIfNoEntry: false })?.mtimeMs

export const getClassifier = (cwd, config) => {
  const { cwd: base, require } = resolveTailwindProject(cwd, config)
  const key = JSON.stringify([base, config])
  const project = projects.get(key)
  if (
    project &&
    project.files.every(([file, time]) => modified(file) === time)
  ) {
    return project.classify
  }
  const dependencies =
    require('tailwindcss/lib/lib/getModuleDependencies').default(config)
  const files = Array.from(dependencies, (file) => [file, modified(file)])
  if (project) {
    for (const [file] of files) delete require.cache[require.resolve(file)]
  }
  const classify = bind(createClassifier(require, config), base)
  if (!project && projects.size >= 8)
    projects.delete(projects.keys().next().value)
  projects.set(key, { classify, files })
  return classify
}

const bind = (classify, cwd) => Object.assign((name) => classify(name), { cwd })
