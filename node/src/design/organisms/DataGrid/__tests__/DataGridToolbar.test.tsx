import React from 'react';
import {describe, expect, it} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import {DataGridProvider} from '../DataGridProvider';
import {DataGridToolbar} from '../DataGridToolbar';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>
    <DataGridProvider>{children}</DataGridProvider>
  </ThemeProvider>
);

describe('DataGridToolbar', () => {
  it('renders medium icon buttons by default', () => {
    render(<DataGridToolbar />, {wrapper});
    const button = screen.getByRole('button', {name: 'Columns'});
    expect(button).toHaveClass('MuiIconButton-sizeMedium');
  });

  it('takes a small size', () => {
    render(<DataGridToolbar size={'small'} />, {wrapper});
    expect(screen.getByRole('button', {name: 'Columns'})).toHaveClass('MuiIconButton-sizeSmall');
  });

  it('names its buttons from labels', () => {
    render(<DataGridToolbar labels={{columns: 'Pick columns', resetSort: 'Clear sorting'}} />, {
      wrapper,
    });
    expect(screen.getByRole('button', {name: 'Pick columns'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Fit columns'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Clear sorting'})).toBeInTheDocument();
  });
});
