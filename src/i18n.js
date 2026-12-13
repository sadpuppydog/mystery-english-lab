import english from './en.json';

const LANGUAGE_KEY = 'mlab:language';
let language = globalThis.localStorage?.getItem(LANGUAGE_KEY) === 'en' ? 'en' : 'zh-Hant';

export function getLanguage() {
  return language;
}

export function setLanguage(next) {
  language = next;
  globalThis.localStorage?.setItem(LANGUAGE_KEY, next);
}

const fragments = Object.keys(english)
  .filter((key) => key.length > 1)
  .sort((a, b) => b.length - a.length)
  .map((key) => key.replace(/[.*+?^$${}()|[\]\\]/g, '\\$&'));
const fragmentPattern = new RegExp(fragments.join('|'), 'gu');

export function translate(value) {
  if (language !== 'en') return value;
  if (Array.isArray(value)) return value.map(translate);
  if (typeof value !== 'string' || !/\p{Script=Han}/u.test(value)) return value;
  const trimmed = value.trim();
  if (Object.hasOwn(english, trimmed)) return value.replace(trimmed, () => english[trimmed]);
  return value.replace(fragmentPattern, (fragment) => english[fragment]);
}
