import {varAlpha} from '@design/theme/utils';
import type {CSSObject, Theme} from '@mui/material';

/**
 * Shared look of an **editable cell** in a table or grid: a dashed primary frame on a faint primary
 * surface, a stronger surface on hover, a solid frame while focused or edited, and a solid surface
 * once the value is changed but not saved. `EditableCell` (a plain table) and `DataGrid`'s editable
 * columns (MUI X) both draw it, so the two never drift.
 */

/** Inset (px) of the frame inside its cell, so the frame never touches the cell borders. */
export const EDITABLE_CELL_INSET = 4;

/**
 * Padding (px) between the frame border and the value. With the inset and the 1px border it puts
 * the value 10px from the cell edge, where a plain cell of `DataGrid` or `DataTable` puts it.
 */
export const EDITABLE_CELL_PADDING = 5;

/** Largest height (px) of the frame; a lower row keeps the inset and shrinks the frame instead. */
export const EDITABLE_CELL_HEIGHT = 30;

/**
 * Height and vertical margin that fit an `EditableCell` into a table cell of the given vertical
 * padding (a CSS length, e.g. `theme.spacing(1)`) without making the row taller than a row of text: the frame reaches into the padding
 * up to the inset, at most `EDITABLE_CELL_HEIGHT` tall, as `DataGrid` draws it.
 */
export const editableCellFitSx = (cellPaddingY: string): CSSObject => {
  const reach = `2 * (${cellPaddingY} - ${EDITABLE_CELL_INSET}px)`;
  const height = `max(calc(1lh + 2px), min(${EDITABLE_CELL_HEIGHT}px, calc(1lh + ${reach})))`;
  // A block-level box: an inline one would sit on the text baseline and add to the line box.
  return {display: 'flex', height, minHeight: 0, marginBlock: `calc((1lh - ${height}) / 2)`};
};

/** The frame and surface of an editable cell at rest, or as changed. */
export const editableCellFrameSx = (theme: Theme, changed = false): CSSObject => {
  const channel = theme.palette.primary.mainChannel;
  return {
    borderRadius: `${theme.radius.sm}px`,
    border: changed
      ? `1px solid ${varAlpha(channel, 0.6)}`
      : `1px dashed ${varAlpha(channel, 0.4)}`,
    backgroundColor: varAlpha(channel, changed ? 0.16 : 0.04),
  };
};

/** The hover surface of an editable cell, a step above its resting one. */
export const editableCellHoverSx = (theme: Theme, changed = false): CSSObject => ({
  backgroundColor: varAlpha(theme.palette.primary.mainChannel, changed ? 0.24 : 0.12),
});

/** The frame of an editable cell while it has the focus or is being edited. */
export const editableCellActiveSx = (theme: Theme): CSSObject => ({
  border: `1px solid ${theme.palette.primary.main}`,
  boxShadow: `0 0 0 1px ${theme.palette.primary.main}`,
});
