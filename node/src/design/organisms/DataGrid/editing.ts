import type {CSSObject, Theme} from '@mui/material';
import {
  EDITABLE_CELL_HEIGHT,
  EDITABLE_CELL_INSET,
  editableCellActiveSx,
  editableCellFrameSx,
  editableCellHoverSx,
} from '../../utils/editableCell';
import {CHANGED_CELL_CLASS} from './constants';

const EDITABLE = '.MuiDataGrid-cell--editable';
const CHANGED = `${EDITABLE}.${CHANGED_CELL_CLASS}`;

// The shared editable-cell frame on the cells of MUI X `editable` columns: an `::after` behind the
// cell content (the cell isolates its own stacking context), inset from the sides and centred
// vertically at most the shared height, so it changes neither the row height nor the text colour.
// In a row too low for the full height the frame keeps the inset, down to a line of text.
export const editableCellsSx = (theme: Theme): CSSObject => ({
  [`& ${EDITABLE}`]: {position: 'relative', isolation: 'isolate', outline: 'none'},
  [`& ${EDITABLE}::after`]: {
    content: '""',
    position: 'absolute',
    left: EDITABLE_CELL_INSET,
    right: EDITABLE_CELL_INSET,
    top: '50%',
    height: `max(calc(1lh + 2px), min(${EDITABLE_CELL_HEIGHT}px, calc(100% - ${
      2 * EDITABLE_CELL_INSET
    }px)))`,
    transform: 'translateY(-50%)',
    zIndex: -1,
    pointerEvents: 'none',
    ...editableCellFrameSx(theme),
  },
  [`& ${EDITABLE}:hover::after`]: editableCellHoverSx(theme),
  [`& ${CHANGED}::after`]: editableCellFrameSx(theme, true),
  [`& ${CHANGED}:hover::after`]: editableCellHoverSx(theme, true),
  [`& ${EDITABLE}:focus::after, & ${EDITABLE}:focus-within::after, & .MuiDataGrid-cell--editing::after`]:
    editableCellActiveSx(theme),
  // The frame replaces MUI X's own focus outline; the doubled `&` out-specifies its rule.
  [`&& ${EDITABLE}:focus, && ${EDITABLE}:focus-within`]: {outline: 'none'},
  '& .MuiDataGrid-cell--editing': {boxShadow: 'none', backgroundColor: 'transparent'},
  '& .MuiDataGrid-cell--editing .MuiInputBase-root': {backgroundColor: 'transparent'},
  // A figure is edited on the side it is shown on.
  '& .MuiDataGrid-cell--editing.MuiDataGrid-cell--textRight input': {textAlign: 'right'},
});
