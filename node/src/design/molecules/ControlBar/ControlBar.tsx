import React from 'react';
import {Box, Typography} from '@mui/material';

export type ControlBarProps = {
  /** Bold label in front of the controls, e.g. "Compare with". */
  label?: React.ReactNode;
  /** Id of the control the label names; renders the label as a `<label>` for it. */
  labelFor?: string;
  /** The controls: selects, toggle groups, chips. */
  children: React.ReactNode;
  /** Supplementary information or actions aligned to the trailing edge. */
  aside?: React.ReactNode;
};

/**
 * A page-level control strip on the page background, without a card: a bold label, its controls
 * and trailing information. Wraps onto more lines on narrow widths.
 */
export const ControlBar = ({label, labelFor, children, aside}: ControlBarProps) => (
  <Box
    role={'group'}
    sx={{display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 2, rowGap: 1}}
  >
    {label != null && label !== '' && (
      <Typography
        component={labelFor ? 'label' : 'span'}
        htmlFor={labelFor}
        variant={'subtitle2'}
        sx={{fontWeight: 'fontWeightBold'}}
      >
        {label}
      </Typography>
    )}
    {children}
    {aside != null && aside !== '' && (
      <Box
        sx={{ml: 'auto', display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary'}}
      >
        {aside}
      </Box>
    )}
  </Box>
);
