import {PaletteMode, PaletteOptions} from '@mui/material';
import {createPaletteChannel, hexToRgbChannel, varAlpha} from '../utils';
import CORE_COLORS from './colors.json';

// ----------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------

declare module '@mui/material/styles' {
  interface Palette {
    stripeRow: string;
  }
  interface PaletteOptions {
    stripeRow?: string;
  }

  interface CommonColors {
    // white
    // black
    whiteChannel: string;
    blackChannel: string;
  }

  interface TypeText {
    // disabled
    disabledChannel: string;
  }

  interface TypeBackground {
    neutral: string;
    // default
    // paper
    neutralChannel: string;
    defaultChannel: string;
    paperChannel: string;
    gradient?: BackgroundGradients;
  }

  interface SimplePaletteColorOptions {
    lighter: string;
    // light
    // main
    // dark
    darker: string;
    lighterChannel: string;
    lightChannel: string;
    mainChannel: string;
    darkChannel: string;
    darkerChannel: string;
  }

  interface PaletteColor {
    lighter: string;
    // light
    // main
    // dark
    darker: string;
    lighterChannel: string;
    lightChannel: string;
    mainChannel: string;
    darkChannel: string;
    darkerChannel: string;
  }

  interface ThemeVars {
    transitions: Theme['transitions'];
  }
}

declare module '@mui/material' {
  interface Color {
    ['50Channel']: string;
    ['100Channel']: string;
    ['200Channel']: string;
    ['300Channel']: string;
    ['400Channel']: string;
    ['500Channel']: string;
    ['600Channel']: string;
    ['700Channel']: string;
    ['800Channel']: string;
    ['900Channel']: string;
  }
}

export const COLOR_TYPES = ['primary', 'secondary', 'info', 'success', 'warning', 'error'] as const;

export type ColorType = 'primary' | 'secondary' | 'info' | 'success' | 'warning' | 'error';

export type ColorsConfig = Record<string, Record<string, string>>;

/**
 * Page-background gradients, indexed by two dimensions: colour mode
 * (`light` / `dark`) × intensity (`vivid` / `subtle` / `neutral`). Each variant
 * is a stack of CSS gradient layers joined into a single `background` value.
 *
 * - `vivid` — the strong, expressive gradient (Auth & Simple layouts).
 * - `subtle` — the sidebar brand glow (Dashboard left sidebar).
 * - `neutral` — the toned-down gradient behind the Dashboard page.
 *
 * `subtle` and `neutral` bake an opaque base in as their lowest layer (the
 * `default` surface colour, or a near-white gradient for the light sidebar), so
 * they are self-contained and can be applied directly as `background` (no
 * separate base colour needed); `vivid` remains an overlay.
 *
 * Exposed on the palette as `background.gradient.{vivid,subtle,neutral}` with
 * each layer stack flattened to a CSS string — see {@link BackgroundGradients}
 * and {@link palette}.
 */
export type GradientVariants = {
  vivid: string[];
  subtle: string[];
  neutral: string[];
};

/**
 * The gradient variants exposed on `palette.background.gradient` — the same
 * three intensities as {@link GradientVariants}, but with each layer stack
 * flattened into a single ready-to-use CSS `background` string.
 */
export type BackgroundGradients = {
  vivid: string;
  subtle: string;
  neutral: string;
};

export type GradientsConfig = {
  light: GradientVariants;
  dark: GradientVariants;
};

// ----------------------------------------------------------------------
// Values
// ----------------------------------------------------------------------

export type GreyScale = Record<
  '50' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900',
  string
>;

/** Neutral roles of one colour mode; each one left out is derived from the grey scale. */
export type NeutralsConfig = {
  grey?: GreyScale;
  common?: {black: string; white: string};
  background?: {default?: string; paper?: string; neutral?: string};
  text?: {primary?: string; secondary?: string; disabled?: string};
  /** Divider colour, any CSS colour. */
  divider?: string;
  /** Hex colour of the hover, selected, focus and disabled-background overlays; grey 500 by default. */
  actionColor?: string;
};

type Channelled<T extends Record<string, string>> = T &
  Record<`${keyof T & string}Channel`, string>;

const channelled = <T extends Record<string, string>>(values: T) =>
  createPaletteChannel(values) as Channelled<T>;

export const grey = channelled(CORE_COLORS.grey as GreyScale);

export const common = channelled(CORE_COLORS.common);

const actions = (mode: PaletteMode, greyScale: Channelled<GreyScale>, color?: string) => {
  const grey500 = greyScale['500Channel'];
  const channel = color ? hexToRgbChannel(color) : grey500;
  return {
    hover: varAlpha(channel, 0.08),
    selected: varAlpha(channel, mode === 'light' ? 0.12 : 0.16),
    focus: varAlpha(channel, mode === 'light' ? 0.2 : 0.24),
    disabled: varAlpha(grey500, 0.8),
    disabledBackground: varAlpha(channel, 0.24),
    hoverOpacity: 0.08,
    disabledOpacity: 0.48,
    active: mode === 'light' ? greyScale[600] : greyScale[500],
  };
};

export function palette(
  mode: PaletteMode,
  colors: ColorsConfig,
  gradients: GradientsConfig,
  neutrals: NeutralsConfig = {}
): PaletteOptions {
  const primary = createPaletteChannel(colors.primary);
  const secondary = createPaletteChannel(colors.secondary);
  const info = createPaletteChannel(colors.info);
  const success = createPaletteChannel(colors.success);
  const warning = createPaletteChannel(colors.warning);
  const error = createPaletteChannel(colors.error);

  const greyScale = neutrals.grey ? channelled(neutrals.grey) : grey;
  const commonColors = neutrals.common ? channelled(neutrals.common) : common;
  const isLight = mode === 'light';

  const text = channelled({
    primary: neutrals.text?.primary ?? (isLight ? greyScale[800] : '#FFFFFF'),
    secondary: neutrals.text?.secondary ?? (isLight ? greyScale[600] : greyScale[500]),
    disabled: neutrals.text?.disabled ?? (isLight ? greyScale[500] : greyScale[600]),
  });

  const background = {
    ...channelled({
      paper: neutrals.background?.paper ?? (isLight ? '#FFFFFF' : greyScale[800]),
      default: neutrals.background?.default ?? (isLight ? greyScale[100] : greyScale[900]),
      neutral: neutrals.background?.neutral ?? (isLight ? greyScale[100] : '#28323D'),
    }),
    gradient: {
      vivid: gradients[mode].vivid.join(', '),
      subtle: gradients[mode].subtle.join(', '),
      neutral: gradients[mode].neutral.join(', '),
    },
  };

  return {
    primary,
    secondary,
    info,
    success,
    warning,
    error,
    grey: greyScale,
    common: commonColors,
    divider: neutrals.divider ?? varAlpha(greyScale['500Channel'], isLight ? 0.3 : 0.4),
    stripeRow: varAlpha(greyScale['500Channel'], 0.07),
    text,
    background,
    action: actions(mode, greyScale, neutrals.actionColor),
    mode,
  };
}
