import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {KpiTile} from '../KpiTile';

const theme = createLightTheme();
const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

describe('KpiTile', () => {
  it('renders a static tile that is not focusable', () => {
    render(<KpiTile label={'Revenue'} value={'12.4'} caption={'USD m'} />, {wrapper});
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(screen.getByText('12.4')).toBeInTheDocument();
    expect(screen.getByText('USD m')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
  });

  it('colours the caption by its tone', () => {
    render(<KpiTile label={'Costs'} value={'8.1'} caption={'+1.2'} tone={'negative'} />, {wrapper});
    expect(screen.getByText('+1.2')).toHaveStyle({color: theme.palette.error.main});
  });

  it('is a selectable tab with onSelect', async () => {
    const onSelect = vi.fn();
    render(<KpiTile label={'Revenue'} value={'12.4'} selected onSelect={onSelect} />, {wrapper});
    const tab = screen.getByRole('tab', {name: /Revenue/});
    expect(tab).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(tab);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
