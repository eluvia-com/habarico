import React from 'react';
import {Icon, IconType} from '@design/atoms/Icon';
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
  /** Dot diameter: `small` 8px, `medium` 10px, `large` 14px. */
  size?: 'small' | 'medium' | 'large';
  /** Glyph drawn inside the dot, e.g. `IconType.Check`; legible from `large` up. */
  icon?: IconType | string;
};

const DIAMETER = {small: 8, medium: 10, large: 14} as const;

/** A coloured semaphore dot with an optional label and a muted caption. */
export const StatusDot = ({
  color,
  label,
  title,
  caption,
  size = 'medium',
  icon,
}: StatusDotProps) => {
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
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: color === 'default' ? 'text.disabled' : `${color}.main`,
        color: color === 'default' ? 'background.paper' : `${color}.contrastText`,
      }}
    >
      {/* An even inset on whole pixels keeps the glyph centred at any device pixel ratio. */}
      {icon && <Icon icon={icon} size={DIAMETER[size] - 4} sx={{display: 'block'}} />}
    </Box>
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
