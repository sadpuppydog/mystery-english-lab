import { Fragment, jsx as reactJsx, jsxs as reactJsxs } from 'react/jsx-runtime';
import { jsxDEV as reactJsxDEV } from 'react/jsx-dev-runtime';
import { getLanguage, translate } from './i18n.js';

export { Fragment };

const textProps = ['children', 'aria-label', 'alt', 'placeholder', 'title'];

function localizeProps(type, props) {
  if (getLanguage() !== 'en' || typeof type !== 'string') return props;
  const localized = { ...props };
  for (const key of textProps) {
    if (Object.hasOwn(props, key)) localized[key] = translate(props[key]);
  }
  return localized;
}

export function jsx(type, props, key) {
  return reactJsx(type, localizeProps(type, props), key);
}

export function jsxs(type, props, key) {
  return reactJsxs(type, localizeProps(type, props), key);
}

export function jsxDEV(type, props, ...rest) {
  return reactJsxDEV(type, localizeProps(type, props), ...rest);
}
