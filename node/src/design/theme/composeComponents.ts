import type {ThemeOptions} from '@mui/material';
import {deepmerge, isPlainObject} from '@mui/utils';

export type ThemeComponents = NonNullable<ThemeOptions['components']>;

type Props = Record<string, unknown>;

const resolve = (style: unknown, props: Props): unknown =>
  typeof style === 'function' ? style(props) : style;

/** Merges two style objects; `variants` arrays are concatenated, other keys taken from `extra`. */
const mergeStyles = (base: unknown, extra: unknown): unknown => {
  if (!isPlainObject(base) || !isPlainObject(extra)) return extra ?? base;
  const result: Record<string, unknown> = {...base};
  for (const [key, value] of Object.entries(extra)) {
    const current = result[key];
    if (key === 'variants' && Array.isArray(current) && Array.isArray(value)) {
      result[key] = [...current, ...value];
    } else if (isPlainObject(current) && isPlainObject(value)) {
      result[key] = mergeStyles(current, value);
    } else {
      result[key] = value;
    }
  }
  return result;
};

const composeStyle = (base: unknown, extra: unknown): unknown => {
  if (base === undefined) return extra;
  if (extra === undefined) return base;
  if (typeof base !== 'function' && typeof extra !== 'function') return mergeStyles(base, extra);
  return (props: Props) => mergeStyles(resolve(base, props), resolve(extra, props));
};

type ComponentConfig = {
  defaultProps?: Record<string, unknown>;
  styleOverrides?: Record<string, unknown>;
  variants?: unknown[];
};

/**
 * Lays `extra` component overrides over `base` without dropping any of them: default props are
 * deep-merged, style overrides of the same slot are applied one after the other (callbacks
 * included) and `variants` are concatenated.
 */
export function composeComponents(base: ThemeComponents, extra?: ThemeComponents): ThemeComponents {
  if (!extra) return base;
  const result: Record<string, ComponentConfig> = {...(base as Record<string, ComponentConfig>)};
  for (const [name, config] of Object.entries(extra as Record<string, ComponentConfig>)) {
    const current = result[name];
    if (!current) {
      result[name] = config;
      continue;
    }
    const styleOverrides = {...current.styleOverrides};
    for (const [slot, style] of Object.entries(config.styleOverrides ?? {})) {
      styleOverrides[slot] = composeStyle(styleOverrides[slot], style);
    }
    result[name] = {
      ...current,
      ...config,
      defaultProps: deepmerge(current.defaultProps ?? {}, config.defaultProps ?? {}),
      styleOverrides,
      variants: [...(current.variants ?? []), ...(config.variants ?? [])],
    };
  }
  return result as ThemeComponents;
}
