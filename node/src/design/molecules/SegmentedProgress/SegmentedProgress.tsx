import React from 'react';
import {Box, Typography} from '@mui/material';
import {type StatusColor, StatusDot} from '../../atoms/StatusDot';

/** One state of the whole: its count, colour and legend label. */
export type ProgressSegment = {
  key: string;
  value: number;
  color: StatusColor;
  label: React.ReactNode;
};

export type SegmentedProgressProps = {
  segments: ProgressSegment[];
  /** Accessible summary of the bar, e.g. "14 of 20 ready". */
  ariaLabel: string;
  /** Legend placement; `none` when the caller renders its own. Defaults to `top`. */
  legend?: 'top' | 'none';
};

/** A stacked progress bar with a dot legend: how a whole splits into states. */
export const SegmentedProgress = ({
  segments,
  ariaLabel,
  legend = 'top',
}: SegmentedProgressProps) => {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  return (
    <Box sx={{display: 'flex', flexDirection: 'column', gap: 1}}>
      {legend === 'top' && (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            columnGap: 2,
            rowGap: 0.5,
            justifyContent: 'flex-end',
          }}
        >
          {segments.map((segment) => (
            <StatusDot
              key={segment.key}
              color={segment.color}
              size={'small'}
              label={
                <>
                  <Typography component={'strong'} variant={'subtitle2'}>
                    {segment.value}
                  </Typography>{' '}
                  {segment.label}
                </>
              }
            />
          ))}
        </Box>
      )}
      <Box
        role={'img'}
        aria-label={ariaLabel}
        sx={{display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', bgcolor: 'divider'}}
      >
        {segments
          .filter((segment) => segment.value > 0)
          .map((segment) => (
            <Box
              key={segment.key}
              sx={{
                width: `${(segment.value / total) * 100}%`,
                bgcolor: segment.color === 'default' ? 'text.disabled' : `${segment.color}.main`,
              }}
            />
          ))}
      </Box>
    </Box>
  );
};
