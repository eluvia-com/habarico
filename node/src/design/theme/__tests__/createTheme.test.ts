import {describe, expect, it} from 'vitest';
import {createBrandThemes, createDarkTheme, createLightTheme} from '@design/theme';

const GREY = {
  50: '#FAFAF9',
  100: '#F5F5F4',
  200: '#E7E5E4',
  300: '#D6D3D1',
  400: '#A8A29E',
  500: '#78716C',
  600: '#57534E',
  700: '#44403C',
  800: '#292524',
  900: '#1C1917',
};

const PRIMARY = {
  lighter: '#FDE68A',
  light: '#FBBF24',
  main: '#D97706',
  dark: '#B45309',
  darker: '#78350F',
  contrastText: '#FFFFFF',
};

describe('createLightTheme / createDarkTheme', () => {
  it('builds the Habarico theme without a configuration', () => {
    const theme = createLightTheme();
    expect(theme.palette.primary.main).toBe('#28BDA3');
    expect(theme.palette.text.primary).toBe('#1C252E');
    expect(theme.palette.background.default).toBe('#F9FAFB');
    expect(theme.palette.action.hover).toBe('rgba(145 158 171 / 0.08)');
    expect(theme.typography.fontFamily).toMatch(/^"DM Sans Variable"/);
    expect(theme.typography.h1.fontFamily).toMatch(/^"Barlow"/);
    expect(theme.radius).toEqual({base: 6, sm: 4, md: 6, lg: 12, pill: 999});
    expect(theme.shape.borderRadius).toBe(6);
    expect(theme.customShadows.metric).toBe('none');
    expect(theme.navigation.logoInverted).toBe(false);
    expect(createDarkTheme().navigation.logoInverted).toBe(true);
  });

  it('replaces one colour role and keeps the others', () => {
    const theme = createLightTheme({colors: {primary: PRIMARY}});
    expect(theme.palette.primary.main).toBe('#D97706');
    expect(theme.palette.primary.mainChannel).toBe('217 119 6');
    expect(theme.palette.secondary.main).toBe('#7E85BC');
  });

  it('derives text, background, divider, actions and shadows from the grey scale', () => {
    const light = createLightTheme({grey: GREY});
    expect(light.palette.text.primary).toBe(GREY[800]);
    expect(light.palette.text.secondary).toBe(GREY[600]);
    expect(light.palette.background.default).toBe(GREY[100]);
    expect(light.palette.divider).toBe('rgba(120 113 108 / 0.3)');
    expect(light.palette.action.hover).toBe('rgba(120 113 108 / 0.08)');
    expect(light.shadows[1]).toContain('rgba(214 211 209 / 0.45)');

    const dark = createDarkTheme({grey: GREY});
    expect(dark.palette.background.paper).toBe(GREY[800]);
    expect(dark.palette.background.default).toBe(GREY[900]);
    expect(dark.palette.text.secondary).toBe(GREY[500]);
  });

  it('takes explicit neutral roles over the derived ones', () => {
    const theme = createLightTheme({
      grey: GREY,
      background: {default: '#FFFBEB'},
      text: {primary: '#111111'},
      divider: '#E5E5E5',
      actionColor: '#D97706',
    });
    expect(theme.palette.background.default).toBe('#FFFBEB');
    expect(theme.palette.background.paper).toBe('#FFFFFF');
    expect(theme.palette.text.primary).toBe('#111111');
    expect(theme.palette.text.secondary).toBe(GREY[600]);
    expect(theme.palette.divider).toBe('#E5E5E5');
    expect(theme.palette.action.hover).toBe('rgba(217 119 6 / 0.08)');
    expect(theme.palette.action.disabled).toBe('rgba(120 113 108 / 0.8)');
  });

  it('sets the font families of body text and of the h1–h3 headings', () => {
    const theme = createLightTheme({fonts: {primary: 'Inter', secondary: 'Fraunces'}});
    expect(theme.typography.fontFamily).toMatch(/^"Inter"/);
    expect(theme.typography.h2.fontFamily).toMatch(/^"Fraunces"/);
    expect(theme.typography.fontSecondaryFamily).toMatch(/^"Fraunces"/);
  });

  it('lays radius, layout, gradients and custom shadows over the Habarico values', () => {
    const theme = createLightTheme({
      radius: {base: 2, md: 2},
      layout: () => ({navVerticalWidth: '260px'}),
      gradients: {light: {neutral: ['linear-gradient(#FFFBEB, #FFFBEB)']}},
      customShadows: {card: '0 0 0 1px #E7E5E4'},
    });
    expect(theme.radius).toEqual({base: 2, sm: 4, md: 2, lg: 12, pill: 999});
    expect(theme.shape.borderRadius).toBe(2);
    expect(theme.layout.navVerticalWidth).toBe('260px');
    expect(theme.layout.navItemHeight).toBe('44px');
    expect(theme.palette.background.gradient?.neutral).toBe('linear-gradient(#FFFBEB, #FFFBEB)');
    expect(theme.palette.background.gradient?.vivid).toBe(
      createLightTheme().palette.background.gradient?.vivid
    );
    expect(theme.customShadows.card).toBe('0 0 0 1px #E7E5E4');
    expect(theme.customShadows.dialog).toBe(createLightTheme().customShadows.dialog);
  });

  it('restyles the navigation apart from the content palette', () => {
    const theme = createLightTheme({navigation: {background: '#1C1917', logoInverted: true}});
    expect(theme.navigation.background).toBe('#1C1917');
    expect(theme.navigation.logoInverted).toBe(true);
    expect(theme.navigation.foreground).toBe(theme.palette.text.disabled);
    expect(theme.palette.background.default).toBe('#F9FAFB');
  });

  it('keeps the library override of a component an application also overrides', () => {
    const theme = createLightTheme({
      components: {MuiCard: {styleOverrides: {root: {outline: '1px solid #E7E5E4'}}}},
    });
    const root = theme.components?.MuiCard?.styleOverrides?.root as unknown as (props: {
      theme: typeof theme;
    }) => Record<string, unknown>;
    expect(root({theme})).toMatchObject({
      borderRadius: theme.radius.lg,
      outline: '1px solid #E7E5E4',
    });
  });
});

describe('createBrandThemes', () => {
  it('builds both modes from the shared values, a per-mode value winning', () => {
    const {lightTheme, darkTheme} = createBrandThemes({
      shared: {
        colors: {primary: PRIMARY},
        fonts: {primary: 'Inter', secondary: 'Fraunces'},
        navigation: {background: '#1C1917', logoInverted: true},
      },
      light: {grey: GREY, navigation: {foreground: '#A8A29E'}},
      dark: {
        colors: {primary: {...PRIMARY, main: '#FBBF24'}},
        fonts: {secondary: 'Inter'},
        background: {default: '#0C0A09'},
      },
    });

    expect(lightTheme.palette.mode).toBe('light');
    expect(lightTheme.palette.primary.main).toBe('#D97706');
    expect(lightTheme.palette.text.primary).toBe(GREY[800]);
    expect(lightTheme.navigation.background).toBe('#1C1917');
    expect(lightTheme.navigation.foreground).toBe('#A8A29E');
    expect(lightTheme.typography.h1.fontFamily).toMatch(/^"Fraunces"/);

    expect(darkTheme.palette.mode).toBe('dark');
    expect(darkTheme.palette.primary.main).toBe('#FBBF24');
    expect(darkTheme.palette.secondary.main).toBe('#7E85BC');
    expect(darkTheme.palette.background.default).toBe('#0C0A09');
    expect(darkTheme.palette.text.primary).toBe('#FFFFFF');
    expect(darkTheme.navigation.background).toBe('#1C1917');
    expect(darkTheme.navigation.logoInverted).toBe(true);
    expect(darkTheme.typography.fontFamily).toMatch(/^"Inter"/);
    expect(darkTheme.typography.h1.fontFamily).toMatch(/^"Inter"/);
  });

  it('composes the shared and the per-mode component overrides', () => {
    const {lightTheme, darkTheme} = createBrandThemes({
      shared: {components: {MuiButton: {defaultProps: {disableRipple: true}}}},
      light: {components: {MuiButton: {defaultProps: {size: 'small'}}}},
    });
    expect(lightTheme.components?.MuiButton?.defaultProps).toMatchObject({
      disableRipple: true,
      size: 'small',
    });
    expect(darkTheme.components?.MuiButton?.defaultProps).toMatchObject({disableRipple: true});
    expect(darkTheme.components?.MuiButton?.defaultProps).not.toHaveProperty('size');
  });
});
