import React from 'react';
import {describe, expect, it} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import {ControlBar} from '../ControlBar';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>{children}</ThemeProvider>
);

describe('ControlBar', () => {
  it('labels the control it names with labelFor', () => {
    render(
      <ControlBar label={'Compare with'} labelFor={'compare'}>
        <select id={'compare'}>
          <option>Budget</option>
        </select>
      </ControlBar>,
      {wrapper}
    );
    expect(screen.getByLabelText('Compare with')).toHaveAttribute('id', 'compare');
    expect(screen.getByRole('group')).toBeInTheDocument();
  });

  it('renders a plain label without labelFor', () => {
    render(
      <ControlBar label={'Period'}>
        <button>Q1</button>
      </ControlBar>,
      {wrapper}
    );
    expect(screen.getByText('Period').tagName).toBe('SPAN');
  });

  it('renders the aside after the controls', () => {
    render(
      <ControlBar aside={'Updated today'}>
        <button>Q1</button>
      </ControlBar>,
      {wrapper}
    );
    const group = screen.getByRole('group');
    expect(group.lastElementChild).toHaveTextContent('Updated today');
  });
});
