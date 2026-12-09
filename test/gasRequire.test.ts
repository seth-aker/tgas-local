import { beforeEach, describe, expect, test } from 'vitest'
import { fs } from 'memfs'
import path from 'node:path'
import { gasRequire } from '../src/gasRequire.js'

let root: string

function load(files: Record<string, string>) {
  for (const [relativePath, contents] of Object.entries(files)) {
    const filePath = path.join(root, relativePath)
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, contents)
  }
  return gasRequire('.', undefined, {
    fileOrder: 'filesystem',
    // glob doesn't use the mocked node:fs unless it is told to
    globOptions: { fs: fs as never, cwd: root, absolute: true },
  })
}

beforeEach(() => {
  root = fs.realpathSync(fs.mkdtempSync('tgas-require-')).toString()
})

describe('top-level declarations', () => {
  test('functions and variables are available', () => {
    const gLib = load({ 'a.ts': 'function add(a: number, b: number) { return a + b }\nconst NAME = "x"\nlet count = 1\nvar old = true' })

    expect(gLib.add(1, 2)).toBe(3)
    expect(gLib.NAME).toBe('x')
    expect(gLib.count).toBe(1)
    expect(gLib.old).toBe(true)
  })

  test('declarations inside functions are not available', () => {
    const gLib = load({ 'a.ts': 'function outer() { const inner = 1; class InnerClass {} return inner }' })

    expect(gLib.inner).toBeUndefined()
    expect(gLib.InnerClass).toBeUndefined()
  })
})

describe('a name declared in two files', () => {
  test('as a function uses the last one, as GAS does', () => {
    const gLib = load({ 'a.ts': 'function shared() { return "a" }', 'b.ts': 'function shared() { return "b" }' })

    expect(gLib.shared()).toBe('b')
  })

  test('as a var uses the last one, as GAS does', () => {
    const gLib = load({ 'a.ts': 'var shared = "a"', 'b.ts': 'var shared = "b"' })

    expect(gLib.shared).toBe('b')
  })
})

describe('classes', () => {
  test('are available and can be constructed', () => {
    const gLib = load({ 'a.ts': 'class Greeter { greet() { return "hi" } }' })

    expect(new gLib.Greeter().greet()).toBe('hi')
  })

  test('keep their name', () => {
    const gLib = load({ 'a.ts': 'class Greeter {}' })

    expect(gLib.Greeter.name).toBe('Greeter')
  })

  test('keep constructors and fields', () => {
    const gLib = load({ 'a.ts': 'class Point { z = 3; constructor(public x: number) {} }' })

    expect(new gLib.Point(1)).toMatchObject({ x: 1, z: 3 })
  })

  test('keep static members', () => {
    const gLib = load({ 'a.ts': 'class Counter { static count = 1; static next() { return Counter.count + 1 } }' })

    expect(gLib.Counter.count).toBe(1)
    expect(gLib.Counter.next()).toBe(2)
  })

  test('keep private members working', () => {
    const gLib = load({ 'a.ts': 'class Secret { #value = 1; read() { return this.#value } }' })

    expect(new gLib.Secret().read()).toBe(1)
  })

  test('can refer to themselves', () => {
    const gLib = load({ 'a.ts': 'class Node_ { clone() { return new Node_() } }' })
    const node = new gLib.Node_()

    expect(node.clone()).toBeInstanceOf(gLib.Node_)
  })

  test('can be extended in another file', () => {
    const gLib = load({
      'a.ts': 'class Base { base() { return 1 } }',
      'b.ts': 'class Child extends Base { child() { return 2 } }',
    })
    const child = new gLib.Child()

    expect(child.base()).toBe(1)
    expect(child.child()).toBe(2)
    expect(child).toBeInstanceOf(gLib.Base)
  })

  test('can be used by functions in another file', () => {
    const gLib = load({
      'a.ts': 'function makeGreeter() { return new Greeter() }',
      'b.ts': 'class Greeter { greet() { return "hi" } }',
    })

    expect(gLib.makeGreeter().greet()).toBe('hi')
  })

  test('assigned to a variable are still available', () => {
    const gLib = load({ 'a.ts': 'const Named = class { value = 1 }' })

    expect(new gLib.Named().value).toBe(1)
  })

  test('used before they are declared still fail when the files load', () => {
    expect(() => load({ 'a.ts': 'const early = new Late()\nclass Late {}' })).toThrow()
  })
})

describe('enums', () => {
  test('are available', () => {
    const gLib = load({ 'a.ts': 'enum Color { Red, Green }' })

    expect(gLib.Color.Green).toBe(1)
  })
})
