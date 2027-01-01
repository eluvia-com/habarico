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

  it('draws an icon inside a dot of the same size', () => {
    const theme = createLightTheme();
    render(<StatusDot color={'success'} size={'large'} icon={'CheckCircle'} title={'Complete'} />, {
      wrapper,
    });
    const dot = screen.getByRole('img', {name: 'Complete'});
    expect(dot).toHaveStyle({width: '14px', height: '14px'});
    expect(dot).toHaveStyle({backgroundColor: theme.palette.success.main});
    expect(dot.querySelector('svg')).toBeInTheDocument();
  });
});
