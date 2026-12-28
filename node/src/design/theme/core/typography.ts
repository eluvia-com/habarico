import {CSSProperties} from 'react';
import {TypographyVariantsOptions} from '@mui/material/styles';
import {pxToRem, responsiveFontSizes, setFont} from '../utils';

// ----------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------

declare module '@mui/material/styles' {
  interface TypographyVariants {
    fontSecondaryFamily: CSSProperties['fontFamily'];
    fontWeightSemiBold: CSSProperties['fontWeight'];
  }

  interface TypographyVariantsOptions {
    fontSecondaryFamily?: CSSProperties['fontFamily'];
    fontWeightSemiBold?: CSSProperties['fontWeight'];
  }

  interface ThemeVars {
    typography: Theme['typography'];
  }
}

// ----------------------------------------------------------------------
// Values
// ----------------------------------------------------------------------

/** Font families of the theme; `secondary` sets the h1–h3 headings. */
export type FontsConfig = {primary?: string; secondary?: string};

export const DEFAULT_FONTS = {primary: 'DM Sans Variable', secondary: 'Barlow'};

export const typography = (fonts: FontsConfig = {}): TypographyVariantsOptions => {
  const primaryFont = setFont(fonts.primary ?? DEFAULT_FONTS.primary);
  const secondaryFont = setFont(fonts.secondary ?? DEFAULT_FONTS.secondary);
  return {
    fontFamily: primaryFont,
    fontSecondaryFamily: secondaryFont,
    fontWeightLight: '300',
    fontWeightRegular: '400',
    fontWeightMedium: '500',
    fontWeightSemiBold: '600',
    fontWeightBold: '700',
    h1: {
      fontWeight: 800,
      lineHeight: 80 / 64,
      fontSize: pxToRem(40),
      fontFamily: secondaryFont,
      ...responsiveFontSizes({sm: 52, md: 58, lg: 64}),
    },
    h2: {
      fontWeight: 800,
      lineHeight: 64 / 48,
      fontSize: pxToRem(32),
      fontFamily: secondaryFont,
      ...responsiveFontSizes({sm: 40, md: 44, lg: 48}),
    },
    h3: {
      fontWeight: 700,
      lineHeight: 1.5,
      fontSize: pxToRem(24),
      fontFamily: secondaryFont,
      ...responsiveFontSizes({sm: 26, md: 30, lg: 32}),
    },
    h4: {
      fontWeight: 700,
      lineHeight: 1.5,
      fontSize: pxToRem(20),
      ...responsiveFontSizes({sm: 20, md: 24, lg: 24}),
    },
    h5: {
      fontWeight: 700,
      lineHeight: 1.5,
      fontSize: pxToRem(18),
      ...responsiveFontSizes({sm: 19, md: 20, lg: 20}),
    },
    h6: {
      fontWeight: 600,
      lineHeight: 28 / 18,
      fontSize: pxToRem(17),
      ...responsiveFontSizes({sm: 18, md: 18, lg: 18}),
    },
    subtitle1: {
      fontWeight: 600,
      lineHeight: 1.5,
      fontSize: pxToRem(16),
    },
    subtitle2: {
      fontWeight: 600,
      lineHeight: 22 / 14,
      fontSize: pxToRem(14),
    },
    body1: {
      lineHeight: 1.5,
      fontSize: pxToRem(16),
    },
    body2: {
      lineHeight: 22 / 14,
      fontSize: pxToRem(14),
    },
    caption: {
      lineHeight: 1.5,
      fontSize: pxToRem(12),
    },
    overline: {
      fontWeight: 700,
      lineHeight: 1.5,
      fontSize: pxToRem(12),
      textTransform: 'uppercase',
    },
    button: {
      fontWeight: 700,
      lineHeight: 24 / 14,
      fontSize: pxToRem(14),
      textTransform: 'unset',
    },
  };
};
