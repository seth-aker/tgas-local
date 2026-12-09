# tgas-local
Typescript support for running and testing [Google Apps Script](https://developers.google.com/apps-script/) (GAS) projects locally. 

## Why is this necessary?
This project is inspired by the project [gas-local](https://github.com/mzagorny/gas-local), but adds typescript support and modern module syntax. It is frustrating to have to compile your typescript files to javascript after any change in order to run tests on your local apps script files. This package removes that time consuming step, speeding up your development and testing process. 
Using this package allows you to run and test your apps script files locally in a node environment without needing to make any changes to the files before pushing or pulling your code to the apps script cloud environment using [clasp](https://developers.google.com/apps-script/guides/clasp).

## Installation
Install this package and the types package for google apps scripts
### Via npm
```
npm i -D tgas-local @types/google-apps-script
```
### Via pnpm
```
pnpm i -D tgas-local @types/google-apps-script
```
tgas-local depends on esbuild, which pnpm blocks from running its install script by default. To allow it, add this to your `pnpm-workspace.yaml`:
```yaml
allowBuilds:
  esbuild: true
```
### TypeScript setup
Since TypeScript 6, `@types` packages are only loaded when they are listed in `types`, so add `google-apps-script` to the `compilerOptions` of your `tsconfig.json`. Without it, the Apps Script globals in your GAS files are type errors.
```json
{
  "compilerOptions": {
    "types": ["google-apps-script"]
  }
}
```
### Optional Plugin
[This plugin](https://github.com/seth-aker/typescript-plugin-tgas-local) adds type checking for the return object from `gasRequire()`. It needs TypeScript 6.0, as TypeScript 7 doesn't support language service plugins.
```
pnpm i -D typescript-plugin-tgas-local
```

Then add this plugin information to "compilerOptions" in your `tsconfig.json` file.
```json
{
  // rest of your compilerOptions
  "plugins": [
    {
      "name": "typescript-plugin-tgas-local",
      "apps-script-directory": "./RELATIVE_PATH_TO_YOUR_GAS_FILES"
    }
  ]
}
```

## Usage
```javascript
// import the gasRequire function
import { gasRequire } from 'tgas-local'

// Pass the relative path from your current working directory to the directory that includes your apps script files.
const gLib = gasRequire('./path-to-local-googleappsscript-directory')

// Call your apps script functions from the gLib object
gLib.yourAppsScriptFunction()
```

## Mocking Google Services
```typescript
import { gasRequire } from 'tgas-local'

// Mock only the parts of a service that your code uses
const gLib = gasRequire('./appsscript-directory', {
  UrlFetchApp: {
    fetch: () => ({ getContentText: () => 'fetch called!' })
  }
})

gLib.UrlFetchApp.fetch() // returns the mock response
```
A mock can only have properties that the real service has, so a misspelled name is a type error, including on objects returned by its functions. To mock something else, such as a library your project uses, add it to `IGlobalMocksObject`:
```typescript
declare module 'tgas-local' {
  interface IGlobalMocksObject {
    MyLibrary?: { doSomething: () => string }
  }
}
```

## Filtering
### Simple file exclusion
```typescript
// Use the options object to pass a filter function. A file is loaded when the filter returns true.
// Paths are absolute, so match on the end of the path.
// Note: gasRequire only reads files with the extensions .ts, .js and .gs, and skips test files (see below)
const options = {
  filter: (filePath: string | Path) => !String(filePath).endsWith('some-file-to-not-include.ts')
}
const gLib = gasRequire('./appscript-directory', mockServices, options)
```
`Path` is the `glob` package's path type: `import type { Path } from 'glob'`. If you write the filter inline in the `gasRequire` call, you can leave out the parameter type.
### Custom Glob options
```javascript
// Accepts any valid parameter of the GlobOptions object from the node-glob library.
// These are merged over the defaults: { cwd: process.cwd(), absolute: true, ignore: <see below> }
const options = {
  globOptions: {
    cwd: './some-other-dir',
    // ...etc
  }
}
```
### Skipped files
By default, gasRequire skips:
- `node_modules` and `__tests__` folders
- test files named `*.test.*` or `*.spec.*`, so tests kept next to your GAS files aren't loaded as GAS code

Setting `ignore` in `globOptions` replaces these defaults.

## Contributing
Pull requests are welcome! I am always open to collaboration. 

Inspired by Mikhail Zagorny's [gas-local](https://github.com/mzagorny/gas-local) package, but with built in native typescript support.

Built with [esbuild](https://github.com/evanw/esbuild) and [glob](https://github.com/isaacs/node-glob)

## Useful links
- [clasp](https://developers.google.com/apps-script/guides/clasp): Develop and manage googleappsscript projects locally
- [gas-local](https://github.com/mzagorny/gas-local): Inspiration for this project
- [typescript-plugin-tgas-local](https://github.com/seth-aker/typescript-plugin-tgas-local): Typescript plugin for strong typing your GAS functions in your tests.
