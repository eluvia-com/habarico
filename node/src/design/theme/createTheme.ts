import {PaletteMode, Theme, createTheme as muiCreateTheme} from '@mui/material';
import {IconSet} from '../atoms/Icon';
import {ThemeComponents, composeComponents} from './composeComponents';
import {
  ColorsConfig,
  CustomShadows,
  FontsConfig,
  GradientVariants,
  GradientsConfig,
  LayoutConfig,
  NavigationConfig,
  NeutralsConfig,
  RadiusConfig,
  components,
  customShadows,
  navigation,
  palette,
  radius,
  shadows,
  typography,
} from './core';
import HABARICO_COLORS from './habarico/colors.json';
import HABARICO_GRADIENTS from './habarico/gradients.json';
import {layout as habaricoLayout} from './habarico/layout';

export type CreateThemeProps = NeutralsConfig & {
  /** Palette colours by role; a role left out keeps the Habarico colour. */
  colors?: Partial<ColorsConfig>;
  /** Background gradients; a variant left out keeps the Habarico gradient. */
  gradients?: {light?: Partial<GradientVariants>; dark?: Partial<GradientVariants>};
  /** Layout dimensions laid over the Habarico layout. */
  layout?: (theme: Theme) => Partial<LayoutConfig>;
  iconSet?: IconSet;
  fonts?: FontsConfig;
  /** Corner radii in px laid over the Habarico scale; `base` is MUI's `shape.borderRadius`. */
  radius?: Partial<RadiusConfig>;
  /** Replaces single custom shadows, e.g. `card` for the root panel surface. */
  customShadows?: Partial<CustomShadows>;
  navigation?: Partial<NavigationConfig>;
  /** Component overrides laid over the library's own (see `composeComponents`). */
  components?: ThemeComponents;
};

// Shadow intensity: the grey step the shadows are cast in.
const SHADOW_STEP: Record<PaletteMode, number> = {light: 300, dark: 900};

function createModeTheme(
  mode: PaletteMode,
  {
    colors,
    gradients,
    layout,
    iconSet = 'material',
    fonts,
    radius: radiusOverrides,
    customShadows: shadowOverrides,
    navigation: navigationOverrides,
    components: componentOverrides,
    ...neutrals
  }: CreateThemeProps
): Theme {
  const paletteVal = palette(
    mode,
    {...HABARICO_COLORS, ...colors},
    {
      light: {...HABARICO_GRADIENTS.light, ...gradients?.light},
      dark: {...HABARICO_GRADIENTS.dark, ...gradients?.dark},
    } satisfies GradientsConfig,
    neutrals
  );
  const radiusVal = {...radius, ...radiusOverrides};
  const theme = muiCreateTheme({
    palette: paletteVal,
    shadows: shadows(SHADOW_STEP[mode], paletteVal.grey as Record<string, string>),
    shape: {borderRadius: radiusVal.base},
    components: composeComponents(components, componentOverrides),
    typography: typography(fonts),
  });
  theme.customShadows = {...customShadows(SHADOW_STEP[mode], theme), ...shadowOverrides};
  theme.layout = {...habaricoLayout(theme), ...layout?.(theme)} as LayoutConfig;
  theme.radius = radiusVal;
  theme.iconSet = iconSet;
  theme.navigation = {...navigation(theme), ...navigationOverrides};
  return theme;
}

export function createLightTheme(props: CreateThemeProps = {}): Theme {
  return createModeTheme('light', props);
}

export function createDarkTheme(props: CreateThemeProps = {}): Theme {
  return createModeTheme('dark', props);
}

/** A brand: values shared by both colour modes, and per-mode values laid over them. */
export type BrandThemeConfig = {
  shared?: CreateThemeProps;
  light?: CreateThemeProps;
  dark?: CreateThemeProps;
};

const forMode = (
  {shared = {}, ...modes}: BrandThemeConfig,
  mode: PaletteMode
): CreateThemeProps => {
  const own = modes[mode] ?? {};
  return {
    ...shared,
    ...own,
    colors: {...shared.colors, ...own.colors},
    background: {...shared.background, ...own.background},
    text: {...shared.text, ...own.text},
    fonts: {...shared.fonts, ...own.fonts},
    radius: {...shared.radius, ...own.radius},
    gradients: {
      light: {...shared.gradients?.light, ...own.gradients?.light},
      dark: {...shared.gradients?.dark, ...own.gradients?.dark},
    },
    customShadows: {...shared.customShadows, ...own.customShadows},
    navigation: {...shared.navigation, ...own.navigation},
    components: composeComponents(shared.components ?? {}, own.components),
  };
};

/**
 * Builds the light and dark theme of a brand from one configuration. A per-mode value replaces
 * the shared one; colour roles, background, text, fonts, radius, gradients, custom shadows and
 * navigation merge key by key, components compose.
 */
export function createBrandThemes(config: BrandThemeConfig): {lightTheme: Theme; darkTheme: Theme} {
  return {
    lightTheme: createLightTheme(forMode(config, 'light')),
    darkTheme: createDarkTheme(forMode(config, 'dark')),
  };
}
