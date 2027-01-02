import React from 'react';
import {describe, expect, it} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen, within} from '@testing-library/react';
import {TimeSeriesChart, type TimeSeriesChartProps} from '../TimeSeriesChart';

const theme = createLightTheme();
const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

const X = [0, 1, 2, 3].map((month) => new Date(2026, month, 1));

const base: TimeSeriesChartProps = {
  x: X,
  series: [
    {id: 'revenue', label: 'Revenue', data: [10, 12, null, 15]},
    {id: 'plan', label: 'Plan', data: [11, 11, 13, 14], color: 'grey', variant: 'dashed'},
  ],
  ariaLabel: 'Revenue over time',
  locale: 'en-US',
};

describe('TimeSeriesChart', () => {
  it('renders the chart as an image named by ariaLabel', () => {
    render(<TimeSeriesChart {...base} />, {wrapper});
    const chart = screen.getByRole('img', {name: 'Revenue over time'});
    expect(chart.querySelector('svg')).toBeInTheDocument();
  });

  it('lists the legend items with their labels', () => {
    render(
      <TimeSeriesChart
        {...base}
        legend={[
          {label: 'Revenue', shape: 'line'},
          {label: 'Plan', shape: 'dashed', color: 'grey'},
          {label: 'Price change', shape: 'diamond', color: 'event'},
        ]}
      />,
      {wrapper}
    );
    const legend = screen.getByRole('list');
    const items = within(legend).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual(['Revenue', 'Plan', 'Price change']);
  });

  it('renders no legend without items', () => {
    render(<TimeSeriesChart {...base} />, {wrapper});
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
