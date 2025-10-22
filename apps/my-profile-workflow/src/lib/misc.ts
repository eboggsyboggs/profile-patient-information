import { MutableRefObject } from 'react';
import { URLSearchParamsInit, createSearchParams } from 'react-router-dom';

export const filterUniqueObjects = (array: any[]): any[] => {
  return [...new Set(array.map((o) => JSON.stringify(o)))].map((string) => JSON.parse(string));
};

const getEntries = (obj: any) => {
  const keySort = (a: any, b: any) => a[0].localeCompare(b[0]);
  return Object.entries(obj).sort(keySort).toString().toLowerCase();
};

export function objectsMatch<T>(obj1: T, obj2: T): boolean {
  return getEntries(obj1) === getEntries(obj2);
}

/**
 * Scrolls an element into view on the page.
 * @param elementId - The id of the element to scroll to.
 * @param position - The position of the element on the page. Defaults to 'start'.
 * @param nearest - The alignment of the element on the page. Defaults to 'start'.
 * @throws {Error} If the element with the given elementId is not found.
 */
export const scrollToElement = (
  elementId: string,
  position: ScrollLogicalPosition = 'start',
  nearest?: ScrollLogicalPosition
): void => {
  const element = document.getElementById(elementId);

  element?.scrollIntoView({
    behavior: 'smooth',
    block: position,
    inline: nearest || position,
  });
};

export const refocusButton = (buttonRef: MutableRefObject<HTMLButtonElement>) => {
  if (buttonRef && buttonRef?.current) {
    buttonRef?.current.focus();
  }
};

export function getSearchParamsString(init?: URLSearchParamsInit) {
  return `?${createSearchParams(init)}`;
}

export function downloadFile(blob: Blob, fileName: string): void {
  const objectURL = window.URL.createObjectURL(new Blob([blob]));
  const link = document.createElement('a');
  link.href = objectURL;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  link.parentNode?.removeChild(link);
  window.URL.revokeObjectURL(objectURL);
}

export const seconds = (numSeconds: number) => numSeconds * 1000;
export const minutes = (numMinutes: number) => numMinutes * seconds(60);

type FinancialsSessionStorageIDs = 'ah-ch-sci-cid' | 'ah-cf-jc' | 'ah-ch-sci-jc';
type PracticeDataSessionStorageIDs = 'sci-entry' | 'sci-brandId' | 'sci-practiceId' | 'sci-isTPU';
type SCISessionStorageKey =
  | FinancialsSessionStorageIDs
  | PracticeDataSessionStorageIDs
  | 'ah-overrideCFWidgetURL'
  | 'sci-photoInstructionsShown';

// Only adding used functions right now. Until @inheritDoc is supported by TypeScript,
// manually copy over description of any others you need to add
// eg sessionStorage.clear or sessionStorage.key for some reason
export const sciSessionStorage = {
  /**
   * Wrapper with stronger typing. Original docs:
   *
   * Returns the current value associated with the given key, or null if the given key does not exist.
   * */
  getItem: (key: SCISessionStorageKey): string | null => sessionStorage.getItem(key),
  /**
   * Wrapper with stronger typing. Original docs:
   *
   * Removes the key/value pair with the given key, if a key/value pair with the given key exists.
   *
   * Dispatches a storage event on Window objects holding an equivalent Storage object.
   * */
  removeItem: (key: SCISessionStorageKey) => sessionStorage.removeItem(key),
  /**
   * Wrapper with stronger typing. Original docs:
   *
   * Sets the value of the pair identified by key to value, creating a new key/value pair if none existed for key previously.
   *
   * Throws a "QuotaExceededError" DOMException exception if the new value couldn't be set. (Setting could fail if, e.g., the user has disabled storage for the site, or if the quota has been exceeded.)
   *
   * Dispatches a storage event on Window objects holding an equivalent Storage object.
   * */
  setItem: (key: SCISessionStorageKey, value: string) => {
    sessionStorage.setItem(key, value);
  },
};

/**
  Use this value for the alt attribute of decorative images.
  Decorative images do not provide any useful context, therefore should be ignored
  by voice over.
 */
export const DECORATIVE_IMAGE_ALT = '';
