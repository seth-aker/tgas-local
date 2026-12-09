import * as esbuild from 'esbuild'
import { globSync, type GlobOptions, type Path } from 'glob'
import * as vm from 'node:vm';
import * as fs from 'node:fs';
import * as acorn from 'acorn';
import { generate } from 'astring';
import { DEFAULT_GLOBAL_MOCKS, type GasValidMocks } from './globalMocks.js'
import { type IGasOptions, defaultOptions } from './options.js'
import { sortFiles } from './sortFiles.js'

export function gasRequire<TMocks = {}>(directory: string, globalMocks?: TMocks & GasValidMocks<TMocks>, options?: IGasOptions) {
  const mocksObject = {
    ...DEFAULT_GLOBAL_MOCKS,
    ...globalMocks,
  };

  const context = vm.createContext(mocksObject)

  const filterFunction = options?.filter ? options.filter : defaultOptions.filter!;
  // The caller's options are merged over these, so passing only `cwd` keeps absolute paths and the default ignore
  const globOptions: GlobOptions = {
    cwd: process.cwd(),
    absolute: true,
    ignore: {
      ignored: isTestFile,
      childrenIgnored: isSkippedDirectory,
    },
    ...options?.globOptions,
  }

  const files = globSync(`${directory}/**/*.{ts,js,gs}`, globOptions)

  const gsFiles = files.filter(filterFunction)

  if (gsFiles.length === 0) {
    console.warn('TGAS-LOCAL: No GAS files found. Return context will be empty');
  }

  try {
    const typescriptString = sortFiles(gsFiles.map(String), options?.fileOrder, options?.claspJsonRoot)
      .map(file => fs.readFileSync(file, 'utf-8'))
      .join('\n\n// --- new file boundary ---\n\n');

    const { code } = esbuild.transformSync(typescriptString, {
      loader: 'ts',
      format: 'esm',
      target: 'es2020'
    })
    const jsFiles = makeDeclarationsGlobal(code);

    vm.runInContext(jsFiles, context, {
      filename: 'local-gas.js'
    })

    return context
  } catch (err) {
    console.error("[tgas-local] Failed to build or run the GAS in-memory bundle:", err)
    throw err;
  }
}
// Tests kept next to the GAS files import their test framework, and GAS code can't contain imports
function isTestFile(path: Path) {
  return /\.(test|spec)\.(ts|js|gs)$/.test(path.name)
}
function isSkippedDirectory(path: Path) {
  return path.name === 'node_modules' || path.name === '__tests__'
}
// Turns top-level const, let and class declarations into var, which makes them properties of the context.
// Only var and function declarations become properties, and the context is what gasRequire returns.
// All of these are visible across files in GAS, so this mirrors how GAS works.
function makeDeclarationsGlobal(code: string): string {
  const ast = acorn.parse(code, {
    // GAS code is a script, so a function can be declared twice, and the last one wins. As a module, that is an error.
    sourceType: 'script',
    ecmaVersion: 2020,
  });
  ast.body = ast.body.map(node => {
    if (node.type === 'VariableDeclaration') {
      node.kind = 'var'
    }
    if (node.type === 'ClassDeclaration') {
      return classDeclarationToVar(node)
    }
    return node
  })
  return generate(ast);
}
// class Foo {} becomes var Foo = class Foo {}, which keeps the class's name and its references to itself.
function classDeclarationToVar(node: acorn.Class & { type: 'ClassDeclaration', id: acorn.Identifier }): acorn.VariableDeclaration {
  const { start, end } = node
  return {
    type: 'VariableDeclaration',
    kind: 'var',
    start,
    end,
    declarations: [{
      type: 'VariableDeclarator',
      id: node.id,
      init: { ...node, type: 'ClassExpression' },
      start,
      end,
    }],
  }
}
