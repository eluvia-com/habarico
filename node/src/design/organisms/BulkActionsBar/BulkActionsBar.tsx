import React from 'react';
import {Box, Checkbox, Stack, SxProps, Theme, Tooltip, Typography} from '@mui/material';
import {type ButtonDefinition, ButtonsStack} from '../../molecules/ButtonsStack';

/** Tooltip and accessible name of the select-all checkbox. */
export type BulkActionsBarLabels = {
  selectAll: string;
};

const DEFAULT_LABELS: BulkActionsBarLabels = {selectAll: 'Select all'};

export type BulkActionsBarProps = {
  /** How many items are selected. */
  selected: number;
  /** How many items the select-all checkbox selects. */
  total: number;
  /** The select-all checkbox: `true` selects every item, `false` clears the selection. */
  onSelectAll?: (checked: boolean) => void;
  /** The selection as text, e.g. "3 messages selected". */
  label: React.ReactNode;
  /** Actions over the selected items, shown while anything is selected. */
  actions: ButtonDefinition[];
  /** Icon-button size; `medium` in a list's card header. */
  size?: 'small' | 'medium';
  labels?: Partial<BulkActionsBarLabels>;
  /** The bar's content while nothing is selected, e.g. the list's filters. */
  children?: React.ReactNode;
  /** Extra styles merged onto the bar. */
  sx?: SxProps<Theme>;
};

/**
 * A list header's selection bar: a select-all checkbox, then either the given content or, once
 * something is selected, the count and the bulk actions.
 */
export const BulkActionsBar = ({
  selected,
  total,
  onSelectAll,
  label,
  actions,
  size = 'medium',
  labels,
  children,
  sx,
}: BulkActionsBarProps) => {
  const {selectAll} = {...DEFAULT_LABELS, ...labels};
  return (
    <Stack
      direction={'row'}
      spacing={1}
      sx={[{alignItems: 'center', minWidth: 0, minHeight: 40}, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {onSelectAll && (
        <Tooltip title={selectAll}>
          <Checkbox
            size={'small'}
            checked={selected > 0 && selected === total}
            indeterminate={selected > 0 && selected < total}
            disabled={total === 0}
            onChange={(event) => onSelectAll(event.target.checked && selected < total)}
            slotProps={{input: {'aria-label': selectAll}}}
          />
        </Tooltip>
      )}
      {selected > 0 ? (
        <>
          <Typography variant={'body2'} sx={{fontWeight: 600, flexGrow: 1, whiteSpace: 'nowrap'}}>
            {label}
          </Typography>
          <ButtonsStack surface={'iconButton'} size={size} buttons={actions} />
        </>
      ) : (
        <Box sx={{flexGrow: 1, minWidth: 0}}>{children}</Box>
      )}
    </Stack>
  );
};
