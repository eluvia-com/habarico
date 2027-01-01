import React from 'react';
import type {ColorType} from '@design/theme/core';
import {Box, Tooltip, Typography} from '@mui/material';

/** A semaphore colour; `default` is the neutral grey dot. */
export type StatusColor = ColorType | 'default';

export type StatusDotProps = {
  /** Semantic palette colour of the dot. */
  color: StatusColor;
  /** Text next to the dot; without it the dot is announced by `title`. */
  label?: React.ReactNode;
  /** Accessible name and tooltip of a dot without a label. */
  title?: string;
  /** Muted secondary text after the label. */
  caption?: React.ReactNode;
  /** Dot diameter: `small` 8px, `medium` 10px. */
  size?: 'small' | 'medium';
};

const DIAMETER = {small: 8, medium: 10} as const;

/** A coloured semaphore dot with an optional label and a muted caption. */
export const StatusDot = ({color, label, title, caption, size = 'medium'}: StatusDotProps) => {
  const hasLabel = label != null && label !== '';
  const dot = (
    <Box
      component={'span'}
      role={hasLabel ? undefined : 'img'}
      aria-label={hasLabel ? undefined : title}
      sx={{
        width: DIAMETER[size],
        height: DIAMETER[size],
        borderRadius: '50%',
        flexShrink: 0,
        display: 'inline-block',
        bgcolor: color === 'default' ? 'text.disabled' : `${color}.main`,
      }}
    />
  );

  if (!hasLabel) return title ? <Tooltip title={title}>{dot}</Tooltip> : dot;

  return (
    <Box component={'span'} sx={{display: 'inline-flex', alignItems: 'center', gap: 0.75}}>
      {dot}
      <Typography component={'span'} variant={'body2'}>
        {label}
        {caption != null && caption !== '' && (
          <Typography component={'span'} variant={'body2'} sx={{color: 'text.secondary', ml: 0.5}}>
            {caption}
          </Typography>
        )}
      </Typography>
    </Box>
  );
};
