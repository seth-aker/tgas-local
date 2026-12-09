/// <reference types="google-apps-script" preserve="true" />

import { mimeTypeMock } from "./constants.js";

export type PartialDeep<T> =
  // If object is a function, return it as a function that returns a partialDeep object
  T extends (...args: infer Args) => infer Return ?
    (...args: Args) => PartialDeep<Return>
  : // Handle Arrays
  T extends (infer U)[] ? PartialDeep<U>[]
  : // Handle BuiltIns (return them as if they are primitives)
  T extends Date | RegExp | Map<any, any> | Set<any> ? T
  : // Else return it as a PartialDeep object
  T extends object ?
    {
      [P in keyof T]?: PartialDeep<T[P]>;
    }
  : T;

// Wrapping with PartialDeep allows one to mock only the elements that are neccessary.
export interface IGlobalMocksObject {
  Adsense?: PartialDeep<GoogleAppsScript.Adsense>;
  AdminDirectory?: PartialDeep<GoogleAppsScript.AdminDirectory>;
  AdminGroupsMigration?: PartialDeep<GoogleAppsScript.AdminGroupsMigration>;
  AdminGroupsSettings?: PartialDeep<GoogleAppsScript.AdminGroupsSettings>;
  AdminLicenseManager?: PartialDeep<GoogleAppsScript.AdminLicenseManager>;
  AdminReports?: PartialDeep<GoogleAppsScript.AdminReports>;
  AdminReseller?: PartialDeep<GoogleAppsScript.AdminReseller>;
  BigQuery?: PartialDeep<GoogleAppsScript.BigQuery>;
  Browser?: PartialDeep<GoogleAppsScript.Base.Browser>;
  CacheService?: PartialDeep<GoogleAppsScript.Cache.CacheService>;
  Calendar?: PartialDeep<GoogleAppsScript.Calendar>;
  CalendarApp?: PartialDeep<GoogleAppsScript.Calendar.CalendarApp>;
  CardService?: PartialDeep<GoogleAppsScript.Card_Service.CardService>;
  Charts?: PartialDeep<GoogleAppsScript.Charts.Charts>;
  Classroom?: PartialDeep<GoogleAppsScript.Classroom>;
  ConferenceDataService?: PartialDeep<GoogleAppsScript.Conference_Data.ConferenceDataService>;
  console?: PartialDeep<Console>;
  Content?: PartialDeep<GoogleAppsScript.Content>;
  ContentService?: PartialDeep<GoogleAppsScript.Content.ContentService>;
  DataStudioApp?: PartialDeep<GoogleAppsScript.Data_Studio.DataStudioApp>;
  Dfareporting?: PartialDeep<GoogleAppsScript.Dfareporting>;
  Docs?: PartialDeep<GoogleAppsScript.Docs>;
  DocumentApp?: PartialDeep<GoogleAppsScript.Document.DocumentApp>;
  Drive?: PartialDeep<GoogleAppsScript.Drive>;
  Drive_v2?: PartialDeep<GoogleAppsScript.Drive_v2>;
  DriveActivity?: PartialDeep<GoogleAppsScript.DriveActivity>;
  DriveApp?: PartialDeep<GoogleAppsScript.Drive.DriveApp>;
  FormApp?: PartialDeep<GoogleAppsScript.Forms.FormApp>;
  Gmail?: PartialDeep<GoogleAppsScript.Gmail>;
  GmailApp?: PartialDeep<GoogleAppsScript.Gmail.GmailApp>;
  GroupsApp?: PartialDeep<GoogleAppsScript.Groups.GroupsApp>;
  HtmlService?: PartialDeep<GoogleAppsScript.HTML.HtmlService>;
  Jdbc?: PartialDeep<GoogleAppsScript.JDBC.Jdbc>;
  LanguageApp?: PartialDeep<GoogleAppsScript.Language.LanguageApp>;
  LinearOptimizationService?: PartialDeep<GoogleAppsScript.Optimization.LinearOptimizationService>;
  LockService?: PartialDeep<GoogleAppsScript.Lock.LockService>;
  Logger?: PartialDeep<GoogleAppsScript.Base.Logger>;
  MailApp?: PartialDeep<GoogleAppsScript.Mail.MailApp>;
  Maps?: PartialDeep<GoogleAppsScript.Maps.Maps>;
  MimeType?: PartialDeep<GoogleAppsScript.Base.MimeType>;
  People?: PartialDeep<GoogleAppsScript.People>;
  PropertiesService?: PartialDeep<GoogleAppsScript.Properties.PropertiesService>;
  ScriptApp?: PartialDeep<GoogleAppsScript.Script.ScriptApp>;
  /** @deprecated Use {@link IGlobalMocksObject.PropertiesService} (`getScriptProperties()`) instead. */
  ScriptProperties?: PartialDeep<GoogleAppsScript.Properties.ScriptProperties>;
  Session?: PartialDeep<GoogleAppsScript.Base.Session>;
  Sheets?: PartialDeep<GoogleAppsScript.Sheets>;
  /** @deprecated SitesApp only worked with Classic Google Sites, which has been shut down. New Google Sites has no Apps Script service to replace it. */
  SitesApp?: PartialDeep<GoogleAppsScript.Sites.SitesApp>;
  Slides?: PartialDeep<GoogleAppsScript.Slides>;
  SlidesApp?: PartialDeep<GoogleAppsScript.Slides.SlidesApp>;
  SpreadsheetApp?: PartialDeep<GoogleAppsScript.Spreadsheet.SpreadsheetApp>;
  TagManager?: PartialDeep<GoogleAppsScript.TagManager>;
  Tasks?: PartialDeep<GoogleAppsScript.Tasks>;
  /** @deprecated UiApp has been shut down. Use {@link IGlobalMocksObject.HtmlService} for web apps and dialogs, or {@link IGlobalMocksObject.CardService} for add-ons, instead. */
  UiApp?: PartialDeep<Record<string, unknown>>;
  UrlFetchApp?: PartialDeep<GoogleAppsScript.URL_Fetch.UrlFetchApp>;
  /** @deprecated Use {@link IGlobalMocksObject.PropertiesService} (`getUserProperties()`) instead. */
  UserProperties?: PartialDeep<GoogleAppsScript.Properties.UserProperties>;
  Utilities?: PartialDeep<GoogleAppsScript.Utilities.Utilities>;
  XmlService?: PartialDeep<GoogleAppsScript.XML_Service.XmlService>;
  YouTube?: PartialDeep<GoogleAppsScript.YouTube>;
  YouTubeAnalytics?: PartialDeep<GoogleAppsScript.YouTubeAnalytics>;
  YoutubePartner?: PartialDeep<GoogleAppsScript.YoutubePartner>;
}

type KeysOf<T> = T extends unknown ? keyof T : never;
type ValueOf<T, K> =
  T extends unknown ?
    K extends keyof T ?
      T[K]
    : never
  : never;

/**
 * Checks a mock against the real service, including the objects returned by its functions.
 * The result is the mock's own shape wherever the mock is valid. A property the service doesn't have
 * becomes `never`, and a value of the wrong type becomes the type the service wants, so that passing
 * the mock is an error at that property. This does the job of an `extends IGlobalMocksObject` constraint,
 * because when a mock fails a constraint, TypeScript checks against the constraint instead of the mock.
 * Types that give no information about their properties, like `any` and `object`, accept anything.
 */
// prettier-ignore
export type GasValidMock<TMock, TService> =
  0 extends 1 & (TMock | TService) ? TMock // if TMock or TService is any
  : TMock extends (...args: infer TArgs) => infer TReturn // if TMock is a function
    ? NonNullable<TService> extends (...args: infer TServiceArgs) => infer TServiceReturn // and TService is a function
      ? TMock extends (...args: TServiceArgs) => any // and TMock can be called with TService args
        ? (...args: TArgs) => GasValidMock<TReturn, TServiceReturn> // then return the mock as is with nested params typed recursively
        : NonNullable<TService> // else return the real function type.
      : [KeysOf<NonNullable<TService>>] extends [never] ? TMock : NonNullable<TService> // if TMock is a function but TService is not: if TService has no keys, TMock is valid, else invalid.
  : TMock extends readonly (infer TItem)[] // if TMock is an array
    ? NonNullable<TService> extends readonly (infer TServiceItem)[] // and service is also an array
      ? readonly GasValidMock<TItem, TServiceItem>[] // and array items recursively are valid
      : [KeysOf<NonNullable<TService>>] extends [never] ? TMock : NonNullable<TService> // if TService does not have keys, TMock is valid, else invalid.
  : TMock extends object // If TMock is an object
    ? [NonNullable<TService>] extends [readonly unknown[] | ((...args: any[]) => any)] // And service is an array or function
      ? NonNullable<TService> // Then TMock is invalid, return the Service type
      : [KeysOf<NonNullable<TService>>] extends [never] // else if TService doesn't have keys
      ? TMock // then return TMock as the type
      : { [K in keyof TMock]: K extends KeysOf<NonNullable<TService>> ? GasValidMock<TMock[K], ValueOf<NonNullable<TService>, K>> : never } // else return an object with the keys of TMock: each key TService also has is checked recursively, each key TService doesn't have becomes never
  : unknown extends TService ? TMock // If Service is Unknown, then TMock can be anything
  : [TService] extends [void] ? TMock // If TService is void (e.g. a void return type) or undefined, TMock can be anything
  : TMock extends null | undefined ? (TMock extends TService ? TMock : TService) // if TMock is null or undefined, it is valid only if TService allows null or undefined.
  : [NonNullable<TService>] extends [object] ? never // If the mock is a primitive but the TService is an object, invalid
  : TMock extends TService ? TMock : TService; // If TMock is a primitive assignable to TService, valid, else invalid.

/** Checks the object passed to `gasRequire`. One already known to be an `IGlobalMocksObject` has nothing left to check. */
export type GasValidMocks<TMocks> =
  [IGlobalMocksObject] extends [TMocks] ? TMocks
  : GasValidMock<TMocks, IGlobalMocksObject>;

const loggerMock = {
  log: (data: any, ...values: any[]) => {
    console.log(data, ...values);
    return loggerMock;
  },
  clear: () => loggerMock,
  getLog: () => "",
};

export const DEFAULT_GLOBAL_MOCKS: IGlobalMocksObject = {
  Logger: loggerMock,
  console: console,
  MimeType: mimeTypeMock,
};
