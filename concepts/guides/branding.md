---
title: Branding
sidebar_position: 7
---

Giving the admin a brand of its own — colours, fonts, corners, navigation and logo — by
configuration alone, without replacing a single component.

The frontend library keeps its whole look in one MUI theme. A brand is a configuration of that
theme, a stylesheet with the fonts, and a logo component. Everything below is an option of the
[`habarico`](/node/installation) package; the backends take no part in it.

| What | Where it is set |
|---|---|
| Colours, fonts, corners, shadows, gradients, navigation, dimensions, component details | `createBrandThemes`, passed to [`SchemaAdmin`](/node/base-components/schema-admin) as `lightTheme` / `darkTheme` |
| Font files | A stylesheet the application imports |
| Logo | `LogoComponent` of `SchemaAdmin` |
| Browser tab title and favicon | The application's `index.html` |

## 1. Build the two themes

`createBrandThemes` takes the values shared by both colour modes and the values of each mode, and
returns the light and the dark theme. Every option is optional: a brand that sets only its primary
colour is a complete brand, and what it leaves out stays Habarico.

```tsx
// brand/theme.ts
import {createBrandThemes} from 'habarico';

export const {lightTheme, darkTheme} = createBrandThemes({
  shared: {
    colors: {
      primary: {
        lighter: '#FDE68A',
        light: '#FBBF24',
        main: '#D97706',
        dark: '#B45309',
        darker: '#78350F',
        contrastText: '#FFFFFF',
      },
    },
  },
});
```

```tsx
// App.tsx
import {SchemaAdmin, SchemaResource} from 'habarico';
import {darkTheme, lightTheme} from './brand/theme';

export const App = () => (
  <SchemaAdmin serviceConfigMap={SERVICES} lightTheme={lightTheme} darkTheme={darkTheme}>
    <SchemaResource name="eshop/product" />
    <SchemaResource name="eshop/order" />
  </SchemaAdmin>
);
```

:::caution
Build the themes once, at module level. A theme created inside a component is a new object on
every render, and React Admin then rebuilds the MUI theme and re-renders the whole admin with it.
:::

`createLightTheme(options)` and `createDarkTheme(options)` build a single theme from the same
options, for an application that needs only one mode.

### How the modes combine

A value in `light` or `dark` replaces the one in `shared`. The grouped options merge key by key
instead, so a mode can change one colour role or one navigation colour and keep the rest:
`colors`, `background`, `text`, `fonts`, `radius`, `gradients`, `customShadows` and `navigation`.
`components` of the two are [composed](#8-component-details).

## 2. Colours

`colors` holds the six palette roles: `primary`, `secondary`, `info`, `success`, `warning` and
`error`. A role left out keeps the Habarico colour. Each role is a scale of five shades and the
text colour that reads on `main`:

| Key | Used for |
|---|---|
| `lighter`, `light` | Tinted backgrounds; text of tinted elements in dark mode |
| `main` | Filled buttons, links, the focus ring, selected controls |
| `dark`, `darker` | Hover of filled buttons, text on tinted backgrounds |
| `contrastText` | Text and icons on `main` |

:::caution
Every colour is a six-digit hex value (`#D97706`). The theme derives translucent variants from the
channels of each colour, and a short hex, `rgb()` or a colour name throws when the theme is built.
:::

Check `contrastText` against `main` for a ratio of at least 4.5:1. A brand colour too light to
carry white text needs a dark `contrastText`, or a darker shade as `main`.

A brand usually has one or two colours of its own, not six. Leave the status roles on the Habarico
values unless the brand defines them — but compare `success` with the brand's `primary` when that
is a green, and `error` when it is a red: a status that looks like the primary action stops reading
as a status.

## 3. Neutrals

The surfaces, the text and the lines come from a grey scale. Setting `grey` alone re-tints all of
them, the shadows included:

```ts
const WARM_GREY = {
  50: '#FAFAF9', 100: '#F5F5F4', 200: '#E7E5E4', 300: '#D6D3D1', 400: '#A8A29E',
  500: '#78716C', 600: '#57534E', 700: '#44403C', 800: '#292524', 900: '#1C1917',
};

createBrandThemes({shared: {grey: WARM_GREY}});
```

| Derived value | Light mode | Dark mode |
|---|---|---|
| `text.primary` | grey 800 | white |
| `text.secondary` | grey 600 | grey 500 |
| `text.disabled` | grey 500 | grey 600 |
| `background.default` | grey 100 | grey 900 |
| `background.paper` | white | grey 800 |
| Divider, hover and selection overlays | grey 500, translucent | grey 500, translucent |
| Shadows | grey 300 | grey 900 |

Each derived value has an option that sets it directly, for a brand whose surfaces are not steps
of its grey scale:

| Option | Type | Sets |
|---|---|---|
| `grey` | `GreyScale` | The ten steps `50`–`900` |
| `common` | `{black, white}` | The two absolute colours |
| `background` | `{default?, paper?, neutral?}` | Page, panel and tinted-area backgrounds |
| `text` | `{primary?, secondary?, disabled?}` | Text colours |
| `divider` | `string` | The divider colour — any CSS colour |
| `actionColor` | `string` | The colour of the hover, selected, focus and disabled-background overlays, in place of grey 500 |

A grey scale usually differs between the modes — a warm light mode and a cool dark one, say — so
it tends to sit in `light` and `dark` rather than in `shared`.

## 4. Fonts

`fonts` names the two families. `primary` sets all text; `secondary` sets the `h1`–`h3` headings.

```ts
createBrandThemes({shared: {fonts: {primary: 'Inter', secondary: 'Fraunces'}}});
```

The theme only names the families — the application loads the files, in a stylesheet of its own:

```css
/* brand/fonts.css */
@font-face {
  font-family: 'Inter';
  font-weight: 100 900;
  font-display: swap;
  src: url('./fonts/Inter-Variable.woff2') format('woff2');
}
```

```ts
// main.tsx
import './brand/fonts.css';
```

An application that keeps the Habarico fonts imports the stylesheet the package ships instead:

```ts
import 'habarico/styles/fonts.css';
```

:::caution
The components use the weights 300 to 800. A family loaded in fewer cuts makes the browser
synthesise the missing ones, and a synthesised bold looks smeared. Either load every cut, or map
each missing weight to the nearest real file with a `@font-face` rule of its own.
:::

To put the secondary family on more than `h1`–`h3`, or to change a weight, override the typography
variants as a [component detail](#8-component-details).

## 5. Corners, shadows and frames

`radius` holds the corner radii in pixels. The components read the step that fits their size:

| Key | Default | Used by |
|---|---|---|
| `base` | `6` | MUI's `shape.borderRadius`: buttons, inputs and everything not named below |
| `sm` | `4` | Small inner elements |
| `md` | `6` | Chips, menu items |
| `lg` | `12` | Cards, panels, dialogs |
| `pill` | `999` | Fully rounded shapes |

```ts
createBrandThemes({shared: {radius: {base: 2, sm: 2, md: 2, lg: 4}}});
```

`customShadows` replaces a single named shadow. The value is any CSS `box-shadow`, which makes it
the way to trade elevation for an outline:

| Key | Surface |
|---|---|
| `card` | Cards and top-level panels |
| `nestedCard` | Panels inside another panel; `none` by default |
| `metric` | The metric tiles of an object hero; `none` by default |
| `dialog` | Dialogs |
| `dropdown` | Menus, popovers, autocomplete lists |
| `pinnedColumn` | The edge of a pinned data-grid column |
| `z1`–`z24` | The general elevation steps |

```ts
// Outlined panels instead of raised ones.
createBrandThemes({
  light: {
    customShadows: {
      card: '0 0 0 1px #E7E5E4',
      nestedCard: '0 0 0 1px #E7E5E4',
      metric: '0 0 0 1px #E7E5E4',
    },
  },
});
```

## 6. Background gradients

Three backgrounds are gradients rather than flat colours. Each is a list of CSS gradient layers,
set per colour mode:

| Variant | Where it shows |
|---|---|
| `vivid` | The login page and the other pages outside the admin shell |
| `neutral` | Behind the content of the admin |
| `subtle` | The sidebar (unless the [navigation](#7-navigation) sets its own), menus, popovers and side panels |

```ts
createBrandThemes({
  light: {
    gradients: {
      light: {
        vivid: [
          'radial-gradient(ellipse at left top, rgb(253 230 138) 0%, transparent 60%)',
          'linear-gradient(#FAFAF9, #FAFAF9)',
        ],
        neutral: ['linear-gradient(#F5F5F4, #F5F5F4)'],
      },
    },
  },
});
```

:::caution
`neutral` and `subtle` are applied as the whole background, so their last layer must be opaque. A
flat colour is written as a gradient between two equal stops, as above.
:::

## 7. Navigation

The sidebar, its collapsed rail and the mobile drawer take their colours from `navigation`, apart
from the content palette. That is what allows a dark sidebar beside light content. Left out, each
colour is derived from the palette.

```ts
createBrandThemes({
  shared: {
    navigation: {
      background: 'linear-gradient(180deg, #292524, #1C1917)',
      foreground: 'rgba(255 255 255 / 0.6)',
      highlightedForeground: '#FFFFFF',
      hoverBackground: 'rgba(255 255 255 / 0.06)',
      hoverForeground: '#FFFFFF',
      activeBackground: '#FDE68A',
      activeHoverBackground: '#FBBF24',
      activeForeground: '#78350F',
      activeIcon: '#78350F',
      glow: 'transparent',
      treeLine: 'rgba(255 255 255 / 0.16)',
      separator: 'rgba(255 255 255 / 0.08)',
      footerTitle: 'rgba(255 255 255 / 0.8)',
      footerForeground: 'rgba(255 255 255 / 0.6)',
      logoInverted: true,
    },
  },
});
```

| Key | Sets |
|---|---|
| `background` | CSS `background` of the sidebar and the mobile drawer |
| `border` | CSS `border-right` of the sidebar |
| `foreground` | Text and icon of an idle item |
| `highlightedForeground` | The parent of an open sub-menu |
| `hoverBackground`, `hoverForeground` | An item under the pointer |
| `activeBackground`, `activeHoverBackground` | The box of the current item |
| `activeForeground`, `activeIcon` | Text and icon of the current item |
| `glow` | The soft light behind the current item; `transparent` hides it |
| `treeLine` | The line joining sub-menu items to their parent |
| `separator` | The dividers between the footer sections |
| `collapseControlBackground`, `collapseControlForeground` | The button that collapses the sidebar |
| `tooltipBackground`, `tooltipForeground`, `tooltipShadow` | The tooltips of the collapsed rail |
| `footerTitle`, `footerForeground` | The labels of the marketing and the status footer |
| `footerChipBackground`, `footerChipForeground` | The version chip in the status footer |
| `logoInverted` | Whether logos on the navigation render their light-on-dark variant |

:::caution
A sidebar that is dark in light mode needs `logoInverted: true` and its own footer chip and
tooltip colours: their defaults come from the light content palette and are too dark to read on it.
:::

## 8. Component details

What the options above do not reach is set per MUI component, in `components` — the same shape as
MUI's own [theme components](https://mui.com/material-ui/customization/theme-components/).

```ts
import type {Theme} from '@mui/material';

// The secondary family on every heading, not only h1–h3.
const heading = ({theme}: {theme: Theme}) => ({
  fontFamily: theme.typography.fontSecondaryFamily,
});

createBrandThemes({
  shared: {
    components: {
      MuiTypography: {styleOverrides: {h4: heading, h5: heading, h6: heading}},
      MuiButton: {
        variants: [
          {
            props: {variant: 'contained', color: 'secondary'},
            style: {backgroundColor: '#E7E5E4', '&:hover': {backgroundColor: '#D6D3D1'}},
          },
        ],
      },
    },
  },
});
```

The library styles most MUI components itself, and an override here is laid **over** that styling,
never in place of it:

- default props are merged, yours winning;
- your style of a slot is applied after the library's, so only the properties you set change;
- your `variants` are appended to the library's.

Read colours, radii and shadows from the `theme` argument of a style callback rather than
repeating a literal: the override then follows the colour mode and the rest of the brand.

:::tip
`composeComponents(base, extra)` is that same merge, exported for an application that assembles
its `components` from several modules.
:::

## 9. Dimensions and icons

`layout` returns the dimensions of the shell that differ from the defaults; it receives the theme,
for `theme.spacing`:

```ts
createBrandThemes({
  shared: {layout: () => ({navVerticalWidth: '260px', navLogoHeight: '72px'})},
});
```

| Key | Default | Sets |
|---|---|---|
| `navVerticalWidth`, `navVerticalCollapsedWidth`, `navMobileWidth` | `300px`, `80px`, `320px` | Width of the sidebar, its rail and the mobile drawer |
| `navLogoHeight` | `96px` | Height of the logo area of the sidebar |
| `navItemHeight` | `44px` | Height of a menu item |
| `navPt`, `navPx` | `theme.spacing(2.5)`, `theme.spacing(1.5)` | Padding of the sidebar |
| `headerDesktopHeight`, `headerMobileHeight` | `72px`, `64px` | Height of the header |
| `headerBlur`, `headerOpacity` | `8px`, `0` | The frosted header |
| `contentPt`, `contentPb`, `contentPx` | `theme.spacing(2.5)` | Padding of the content area |

`iconSet` selects the icon family; `'material'` is the only one the library ships.

## 10. Logo

`LogoComponent` of `SchemaAdmin` renders the logo in the sidebar, on the login page and on the
other pages outside the shell. It is a component of your own receiving `LogoComponentProps`:

| Prop | Meaning |
|---|---|
| `icon` | Render the symbol alone: the collapsed sidebar and the login page |
| `inverted` | Render the variant for a dark background |
| `monochromatic` | Render the single-colour variant |
| `href`, `disableLink` | Where the logo links to |
| `height`, `maxWidth`, `px`, `mb`, … | Box props placing the logo; pass them on to the root element |

```tsx
// brand/Logo.tsx
import {Box} from '@mui/material';
import {type LogoComponentProps, RouterLink} from 'habarico';
import logo from './logo.svg';
import logoInverted from './logo-inverted.svg';
import symbol from './symbol.svg';
import symbolInverted from './symbol-inverted.svg';

export const Logo = ({inverted, icon, href, disableLink, monochromatic, ...box}: LogoComponentProps) => {
  const src = icon ? (inverted ? symbolInverted : symbol) : inverted ? logoInverted : logo;
  const image = (
    <Box
      component="img"
      src={src}
      alt="E-shop"
      sx={{width: 1, height: 1, objectFit: 'contain'}}
    />
  );
  return (
    <Box {...box}>
      {disableLink || !href ? image : <RouterLink href={href}>{image}</RouterLink>}
    </Box>
  );
};
```

Switch between files the brand supplies; do not recolour one file in code. A brand manual
normally forbids it, and the supplied variants already account for both backgrounds. On the
navigation `inverted` follows `navigation.logoInverted`, elsewhere the colour mode.

## 11. One branded admin for several applications

When more than one application carries the brand, put the themes, the font stylesheet and the logo
into a package of their own and export `SchemaAdmin` with them filled in. An application then
mounts that component and knows nothing about the brand:

```tsx
// branded-admin/src/index.tsx
import {SchemaAdmin, type SchemaAdminProps} from 'habarico';
import {Logo} from './brand/Logo';
import {darkTheme, lightTheme} from './brand/theme';
import './brand/fonts.css';

export const BrandedAdmin = (props: SchemaAdminProps) => (
  <SchemaAdmin lightTheme={lightTheme} darkTheme={darkTheme} LogoComponent={Logo} {...props} />
);
```

The props are spread last, so an application can still replace any of the three.

## Before you ship

- Walk a list, a detail, a form with a validation error, a dialog, the login page and an unknown
  URL — in light and in dark mode, with the sidebar expanded and collapsed.
- Check text contrast wherever the brand replaced a colour: `contrastText` on `main`, the
  navigation foregrounds on its background, chips on tinted backgrounds.
- Open the settings panel and switch on high contrast and each density; both are derived from the
  theme and must stay readable.
- Look at one screen with the brand removed (`createBrandThemes({})`). A difference that is not a
  colour, a font or a corner is a component override doing more than branding.

## What branding is not

Do not copy a library component to change how it looks, and do not restyle one from the outside
with CSS selectors on its class names: both break on the next release. A look the options above
cannot produce is a missing option — a gap in the theme, to be reported and closed in the library.

## See also

- [`SchemaAdmin`](/node/base-components/schema-admin) — `lightTheme`, `darkTheme`, `LogoComponent`
- [Installation](/node/installation) — the stylesheet with the default fonts
- [Login page](/node/page-components/auth-page-component)
