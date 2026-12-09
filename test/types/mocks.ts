// Checked by `pnpm test:types`, not run. Each @ts-expect-error fails the check if its next line has no error.
import { vi } from 'vitest'
import { gasRequire } from '../../src/gasRequire.js'
import type { IGlobalMocksObject } from '../../src/globalMocks.js'

// Valid mocks
gasRequire('.')
gasRequire('.', undefined, { fileOrder: 'filesystem' })
gasRequire('.', {})
gasRequire('.', { UrlFetchApp: {} })
gasRequire('.', { UrlFetchApp: undefined })
gasRequire('.', { UrlFetchApp: { fetch: undefined } })
gasRequire('.', { UrlFetchApp: { fetch: vi.fn(), fetchAll: vi.fn() }, SpreadsheetApp: { getUi: vi.fn() } })
gasRequire('.', { UrlFetchApp: { fetch: vi.fn(() => ({ getContentText: () => 'x' })) } })
gasRequire('.', { UrlFetchApp: { fetch: () => ({}) } })
gasRequire('.', { UrlFetchApp: { fetch: (url: string) => ({ getContentText: () => url }) } })
gasRequire('.', { UrlFetchApp: { fetch: () => ({ getAllHeaders: () => ({ anyHeader: 'x' }) }) } })
gasRequire('.', { SpreadsheetApp: { getActiveSpreadsheet: () => ({ getActiveSheet: () => ({ getName: () => 'x' }) }) } })
gasRequire('.', { SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheets: () => [{ getName: () => 'x' }] }) } })
gasRequire('.', { Session: { getScriptTimeZone: () => 'UTC' } })
gasRequire('.', { MimeType: { PDF: 'application/pdf' } })
gasRequire('.', { console: { log: vi.fn() } })
gasRequire('.', { Logger: { clear: () => 1 } })
gasRequire('.', { UiApp: { anything: 1 } })

const unannotated = { UrlFetchApp: { fetch: vi.fn() } }
gasRequire('.', unannotated)
const checked = { UrlFetchApp: { fetch: vi.fn() } } satisfies IGlobalMocksObject
gasRequire('.', checked)
const annotated: IGlobalMocksObject = { UrlFetchApp: { fetch: vi.fn() } }
gasRequire('.', annotated)

// Properties the real services don't have
// @ts-expect-error
gasRequire('.', { UrlFetchAp: {} })
// @ts-expect-error
gasRequire('.', { UrlFetchApp: {}, SpreadsheetAp: {} })
// @ts-expect-error
gasRequire('.', { UrlFetchApp: { fetchh: vi.fn() } })
// @ts-expect-error
gasRequire('.', { UrlFetchApp: { fetch: vi.fn(), fetchh: vi.fn() } })
// @ts-expect-error
gasRequire('.', { UrlFetchApp: { fetch: () => ({ getContentTxt: () => 'x' }) } })
// @ts-expect-error
gasRequire('.', { UrlFetchApp: { fetch: () => ({ getContentText: () => 'x', getContentTxt: () => 'x' }) } })
// @ts-expect-error
gasRequire('.', { UrlFetchApp: { fetch: vi.fn(() => ({ getContentText: () => 'x', getContentTxt: () => 'x' })) } })
// @ts-expect-error
gasRequire('.', { SpreadsheetApp: { getActiveSpreadsheet: () => ({ getActiveSheet: () => ({ getName: () => 'x', getNam: () => 'x' }) }) } })
// @ts-expect-error
gasRequire('.', { SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheets: () => [{ getName: () => 'x', getNam: () => 'x' }] }) } })
// @ts-expect-error
gasRequire('.', { MimeType: { PDF: 'application/pdf', PDFF: 'x' } })
const misspelled = { UrlFetchApp: { fetch: vi.fn(), fetchh: vi.fn() } }
// @ts-expect-error
gasRequire('.', misspelled)

// Values of the wrong type
// @ts-expect-error
gasRequire('.', { UrlFetchApp: { fetch: () => 'not a response' } })
// @ts-expect-error
gasRequire('.', { UrlFetchApp: { fetch: (url: number) => ({}) } })
// @ts-expect-error
gasRequire('.', { UrlFetchApp: { fetch: 'not a function' } })
// @ts-expect-error
gasRequire('.', { MimeType: { PDF: () => 'x' } })
// @ts-expect-error
gasRequire('.', { UrlFetchApp: { fetch: () => ({ getResponseCode: () => 'not a number' }) } })
// @ts-expect-error
gasRequire('.', { SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheets: () => ({}) }) } })
