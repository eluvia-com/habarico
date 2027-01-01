import React from 'react';
import {describe, expect, it} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import {type ProgressSegment, SegmentedProgress} from '../SegmentedProgress';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>{children}</ThemeProvider>
);

const SEGMENTS: ProgressSegment[] = [
  {key: 'ready', value: 14, color: 'success', label: 'ready'},
  {key: 'pending', value: 6, color: 'warning', label: 'pending'},
  {key: 'failed', value: 0, color: 'error', label: 'failed'},
];

const bar = () => screen.getByRole('img', {name: '14 of 20 ready'});

describe('SegmentedProgress', () => {
  it('splits the bar by the share of each segment and skips empty ones', () => {
    render(<SegmentedProgress segments={SEGMENTS} ariaLabel={'14 of 20 ready'} />, {wrapper});
    const parts = Array.from(bar().children) as HTMLElement[];
    expect(parts).toHaveLength(2);
    expect(parts[0]).toHaveStyle({width: '70%'});
    expect(parts[1]).toHaveStyle({width: '30%'});
  });

  it('lists every segment with its value in the legend', () => {
    render(<SegmentedProgress segments={SEGMENTS} ariaLabel={'14 of 20 ready'} />, {wrapper});
    expect(screen.getByText('14')).toBeInTheDocument();
    expect(screen.getByText('pending')).toBeInTheDocument();
    expect(screen.getByText('failed')).toBeInTheDocument();
  });

  it('leaves the legend out with legend none', () => {
    render(<SegmentedProgress segments={SEGMENTS} ariaLabel={'14 of 20 ready'} legend={'none'} />, {
      wrapper,
    });
    expect(screen.queryByText('pending')).not.toBeInTheDocument();
  });

  it('renders an empty track when every segment is zero', () => {
    render(
      <SegmentedProgress
        segments={SEGMENTS.map((segment) => ({...segment, value: 0}))}
        ariaLabel={'14 of 20 ready'}
      />,
      {wrapper}
    );
    expect(bar().children).toHaveLength(0);
  });
});
