import React from 'react';
import {describe, expect, it} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import {StatusDot} from '../StatusDot';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>{children}</ThemeProvider>
);

describe('StatusDot', () => {
  it('renders the label and caption next to a decorative dot', () => {
    render(<StatusDot color={'success'} label={'Ready'} caption={'3 of 4'} />, {wrapper});
    expect(screen.getByText('Ready')).toBeInTheDocument();
    expect(screen.getByText('3 of 4')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('announces a dot without a label by its title', () => {
    render(<StatusDot color={'warning'} title={'Amber'} />, {wrapper});
    expect(screen.getByRole('img', {name: 'Amber'})).toBeInTheDocument();
  });

  it('paints the semantic colour and falls back to the disabled grey for default', () => {
    const theme = createLightTheme();
    const {rerender} = render(<StatusDot color={'error'} title={'Red'} />, {wrapper});
    expect(screen.getByRole('img')).toHaveStyle({backgroundColor: theme.palette.error.main});
    rerender(<StatusDot color={'default'} title={'None'} />);
    expect(screen.getByRole('img')).toHaveStyle({backgroundColor: theme.palette.text.disabled});
  });
});
