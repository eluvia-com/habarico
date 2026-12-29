import React from 'react';
import {describe, expect, it} from 'vitest';
import {createDarkTheme, createLightTheme} from '@design/theme';
import {type Theme, ThemeProvider} from '@mui/material';
import {render} from '@testing-library/react';
import {Panel} from '../Panel';

const OUTLINE = '0 0 0 1px #e7e5e4';

const nestedShadow = (theme: Theme, emphasized = false) => {
  const {getByTestId} = render(
    <ThemeProvider theme={theme}>
      <Panel>
        <Panel emphasized={emphasized}>
          <span data-testid={'inner'}>Order lines</span>
        </Panel>
      </Panel>
    </ThemeProvider>
  );
  return getComputedStyle(getByTestId('inner').parentElement as HTMLElement).boxShadow;
};

describe('Panel nested surface', () => {
  it('stays flat with the Habarico theme', () => {
    expect(nestedShadow(createLightTheme())).toBe('none');
  });

  it.each([
    ['light', createLightTheme],
    ['dark', createDarkTheme],
  ])('draws customShadows.nestedCard in the %s mode', (_, create) => {
    expect(nestedShadow(create({customShadows: {nestedCard: OUTLINE}}))).toBe(OUTLINE);
  });

  it('layers the emphasis outline in front of customShadows.nestedCard', () => {
    const shadow = nestedShadow(createLightTheme({customShadows: {nestedCard: OUTLINE}}), true);
    expect(shadow).toMatch(/^inset 0 0 0 2px #[0-9a-f]+, ?0 0 0 1px #e7e5e4$/);
  });

  it('draws the emphasis outline alone when the nested surface has no shadow', () => {
    expect(nestedShadow(createLightTheme(), true)).toMatch(/^inset 0 0 0 2px [^,]+$/);
  });
});
