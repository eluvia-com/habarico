import type {Theme} from '@mui/material';
import {varAlpha} from '../utils';

/**
 * Colours of the app-shell navigation (sidebar, collapsed rail, mobile drawer). They are separate
 * from the content palette, so a sidebar can stay dark while the content is light.
 */
export type NavigationConfig = {
  /** CSS `background` of the sidebar and the mobile drawer. */
  background: string;
  /** CSS `border-right` of the sidebar. */
  border: string;
  /** Idle item text and icon. */
  foreground: string;
  /** Parent of an open sub-menu. */
  highlightedForeground: string;
  hoverBackground: string;
  /** Item text on hover; the idle colour stays when left out. */
  hoverForeground?: string;
  activeBackground: string;
  activeHoverBackground: string;
  activeForeground: string;
  activeIcon: string;
  /** Soft glow behind the active item; `transparent` hides it. */
  glow: string;
  /** Rail connecting sub-menu items to their parent. */
  treeLine: string;
  /** Dividers between the footer sections. */
  separator: string;
  collapseControlBackground: string;
  /** Collapse button icon; the IconButton default stays when left out. */
  collapseControlForeground?: string;
  /** Tooltips of the collapsed rail; the MUI tooltip stays when left out. */
  tooltipBackground?: string;
  tooltipForeground?: string;
  tooltipShadow?: string;
  /** Marketing footer label. */
  footerTitle: string;
  /** Status footer labels. */
  footerForeground: string;
  /** Version chip in the status footer; the soft default chip stays when left out. */
  footerChipBackground?: string;
  footerChipForeground?: string;
  /** Whether logos on the navigation render their light-on-dark variant. */
  logoInverted: boolean;
};

declare module '@mui/material/styles' {
  interface Theme {
    navigation: NavigationConfig;
  }

  interface ThemeVars {
    navigation: NavigationConfig;
  }
}

/** Navigation colours derived from the palette: the default Habarico sidebar. */
export function navigation(theme: Theme): NavigationConfig {
  const {palette} = theme;
  const isLight = palette.mode === 'light';
  return {
    background: palette.background.gradient?.subtle ?? palette.background.default,
    border: 'none',
    foreground: palette.text.disabled,
    highlightedForeground: palette.text.primary,
    hoverBackground: palette.action.hover,
    activeBackground: varAlpha(palette.primary.mainChannel, isLight ? 0.06 : 0.2),
    activeHoverBackground: varAlpha(palette.primary.mainChannel, isLight ? 0.12 : 0.28),
    activeForeground: isLight ? palette.primary.dark : palette.primary.light,
    activeIcon: isLight ? palette.primary.main : palette.primary.lighter,
    glow: varAlpha(palette.primary.lighterChannel, isLight ? 0.15 : 0.12),
    treeLine: varAlpha(palette.grey['500Channel'], 0.32),
    separator: palette.background.default,
    collapseControlBackground: palette.background.default,
    footerTitle: palette.text.disabled,
    footerForeground: palette.text.secondary,
    logoInverted: !isLight,
  };
}
