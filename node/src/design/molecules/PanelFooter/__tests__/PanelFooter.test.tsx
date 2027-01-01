import React from 'react';
import {describe, expect, it} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import {PanelFooter} from '../PanelFooter';

describe('PanelFooter', () => {
  it('lets the left slot shrink while the right slot keeps its width', () => {
    render(
      <ThemeProvider theme={createLightTheme()}>
        <PanelFooter left={<span>Two inputs need a review</span>} right={<button>Save</button>} />
      </ThemeProvider>
    );
    expect(screen.getByText('Two inputs need a review').parentElement).toHaveStyle({
      minWidth: '0',
      flexGrow: '1',
      flexShrink: '1',
    });
    expect(screen.getByRole('button', {name: 'Save'}).parentElement).toHaveStyle({
      flexShrink: '0',
    });
  });
});
