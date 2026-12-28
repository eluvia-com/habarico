import {describe, expect, it} from 'vitest';
import {composeComponents} from '@design/theme';
import type {ThemeComponents} from '@design/theme';

type RootStyle = (props: {ownerState: {dense: boolean}}) => Record<string, unknown>;

const rootOf = (components: ThemeComponents) =>
  components.MuiButton?.styleOverrides?.root as unknown as RootStyle;

describe('composeComponents', () => {
  it('returns the base when there is nothing to lay over it', () => {
    const base: ThemeComponents = {MuiButton: {defaultProps: {size: 'small'}}};
    expect(composeComponents(base)).toBe(base);
  });

  it('adds a component the base does not override', () => {
    const result = composeComponents(
      {MuiButton: {defaultProps: {size: 'small'}}},
      {MuiLink: {defaultProps: {underline: 'hover'}}}
    );
    expect(result.MuiButton?.defaultProps).toEqual({size: 'small'});
    expect(result.MuiLink?.defaultProps).toEqual({underline: 'hover'});
  });

  it('merges default props, the extra value winning', () => {
    const result = composeComponents(
      {MuiButton: {defaultProps: {size: 'small', disableElevation: true}}},
      {MuiButton: {defaultProps: {size: 'large'}}}
    );
    expect(result.MuiButton?.defaultProps).toEqual({size: 'large', disableElevation: true});
  });

  it('keeps a slot only one side styles', () => {
    const result = composeComponents(
      {MuiButton: {styleOverrides: {root: {padding: 4}}}},
      {MuiButton: {styleOverrides: {startIcon: {margin: 2}}}}
    );
    expect(result.MuiButton?.styleOverrides).toEqual({root: {padding: 4}, startIcon: {margin: 2}});
  });

  it('merges two style objects of one slot', () => {
    const result = composeComponents(
      {MuiButton: {styleOverrides: {root: {padding: 4, '&:hover': {opacity: 0.8}}}}},
      {MuiButton: {styleOverrides: {root: {margin: 2, '&:hover': {color: 'red'}}}}}
    );
    expect(result.MuiButton?.styleOverrides?.root).toEqual({
      padding: 4,
      margin: 2,
      '&:hover': {opacity: 0.8, color: 'red'},
    });
  });

  it('runs a base callback and lays the extra style over its result', () => {
    const result = composeComponents(
      {
        MuiButton: {
          styleOverrides: {
            root: (({ownerState}: {ownerState: {dense: boolean}}) => ({
              padding: ownerState.dense ? 2 : 8,
              margin: 1,
            })) as never,
          },
        },
      },
      {MuiButton: {styleOverrides: {root: {margin: 4}}}}
    );
    expect(rootOf(result)({ownerState: {dense: true}})).toEqual({padding: 2, margin: 4});
    expect(rootOf(result)({ownerState: {dense: false}})).toEqual({padding: 8, margin: 4});
  });

  it('concatenates the variants of a slot and of the component', () => {
    const baseVariant = {props: {color: 'primary'}, style: {padding: 4}} as const;
    const extraVariant = {props: {color: 'secondary'}, style: {padding: 8}} as const;
    const result = composeComponents(
      {MuiButton: {variants: [baseVariant], styleOverrides: {root: {variants: [baseVariant]}}}},
      {MuiButton: {variants: [extraVariant], styleOverrides: {root: {variants: [extraVariant]}}}}
    );
    expect(result.MuiButton?.variants).toEqual([baseVariant, extraVariant]);
    expect(result.MuiButton?.styleOverrides?.root).toEqual({variants: [baseVariant, extraVariant]});
  });
});
