import React from 'react';
import {ButtonBase, SxProps, Theme} from '@mui/material';
import {
  EDITABLE_CELL_HEIGHT,
  EDITABLE_CELL_PADDING,
  editableCellActiveSx,
  editableCellFrameSx,
  editableCellHoverSx,
} from '../../utils/editableCell';

export type EditableCellProps = {
  /** The value as shown, already formatted; empty for a blank cell. */
  value: React.ReactNode;
  /** Opens the editor; gets the cell to anchor a popover to. */
  onClick: (anchor: HTMLElement) => void;
  /** Accessible name: what the cell holds and its value, e.g. "Rent Jan: 1,200". */
  'aria-label': string;
  /** Marks a value changed but not yet saved. */
  changed?: boolean;
  /** Side the value sits on. Defaults to `right`, for figures. */
  align?: 'left' | 'right';
  disabled?: boolean;
  /** Extra styles merged onto the cell. */
  sx?: SxProps<Theme>;
};

/**
 * The content of an editable table cell: a button in the shared editable-cell frame that opens the
 * caller's editor, e.g. a popover anchored to it. Fills its table cell, which pads it by
 * `EDITABLE_CELL_INSET`; the caller keeps the value.
 */
export const EditableCell = ({
  value,
  onClick,
  'aria-label': ariaLabel,
  changed = false,
  align = 'right',
  disabled,
  sx,
}: EditableCellProps) => (
  <ButtonBase
    aria-label={ariaLabel}
    disabled={disabled}
    onClick={(event) => onClick(event.currentTarget)}
    sx={[
      (theme) => ({
        ...editableCellFrameSx(theme, changed),
        width: '100%',
        minHeight: EDITABLE_CELL_HEIGHT,
        px: `${EDITABLE_CELL_PADDING}px`,
        justifyContent: align === 'left' ? 'flex-start' : 'flex-end',
        font: 'inherit',
        color: 'inherit',
        '&:hover': editableCellHoverSx(theme, changed),
        '&.Mui-focusVisible': editableCellActiveSx(theme),
        '&.Mui-disabled': {
          color: theme.palette.text.disabled,
          borderColor: theme.palette.divider,
          backgroundColor: 'transparent',
        },
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {value}
  </ButtonBase>
);
