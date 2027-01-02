import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {varAlpha} from '@design/theme/utils';
import {Box, SxProps, Table, TableBody, TableCell, TableHead, TableRow, Theme} from '@mui/material';
import {DENSITY_TABLE_PADDING_Y} from '../../constants';
import type {Density} from '../../layouts/contexts/SettingsContext/types';
import {EditableCell} from '../../molecules/EditableCell';
import {EDITABLE_CELL_INSET, editableCellFitSx} from '../../utils/editableCell';

export type PeriodColumn = {key: string; label: string};

/** A run of consecutive columns under one header, e.g. Actual / Current month / Forecast. */
export type PeriodBand = {label: string; from: string; to: string; highlight?: boolean};

/**
 * `group` a shaded heading row, `item` a plain row, `total` a subtotal in the footer under an
 * accent line, `grandTotal` the tinted final row, `custom` a row rendered by `render`.
 */
export type PeriodRowKind = 'group' | 'item' | 'total' | 'grandTotal' | 'custom';

export type PeriodRow = {
  id: string;
  kind: PeriodRowKind;
  label?: React.ReactNode;
  /** Accessible row name when `label` is not plain text; editable cells are named after it. */
  ariaLabel?: string;
  /** Values by column key; a missing value renders as an empty cell. */
  values?: Record<string, number | null | undefined>;
  /** Controls before the label, e.g. a drag handle. */
  labelStart?: React.ReactNode;
  /** Controls after the label, e.g. a delete button. */
  labelEnd?: React.ReactNode;
  /** Content of a `custom` row's label cell, e.g. an "Add row" button. */
  render?: () => React.ReactNode;
};

/** Accessible text of the table's own content. */
export type PeriodTableLabels = {
  /** Spoken value of an empty editable cell. */
  emptyCell: string;
};

const DEFAULT_LABELS: PeriodTableLabels = {emptyCell: 'empty'};

export type PeriodTableProps = {
  columns: PeriodColumn[];
  bands?: PeriodBand[];
  rows: PeriodRow[];
  /** Header of the sticky label column, e.g. "Item". */
  labelHeader: React.ReactNode;
  /** Column drawn as the open period: tinted and framed. */
  highlightColumn?: string;
  /** Column scrolled into view on mount. */
  scrollToColumn?: string;
  /** Locale of the default number format; the browser's when omitted. */
  locale?: string;
  /** Formats a value; replaces the locale number format. */
  formatValue?: (value: number) => string;
  /** Colours negative values red and positive green. */
  signColors?: boolean;
  isCellEditable?: (row: PeriodRow, column: string) => boolean;
  /** Marks an editable cell whose value is changed but not yet saved. */
  isCellChanged?: (row: PeriodRow, column: string) => boolean;
  /** Called with the editable cell's button, to anchor an editor popover. */
  onCellClick?: (row: PeriodRow, column: string, anchor: HTMLElement) => void;
  /** Accessible name of the scrolling region. */
  ariaLabel: string;
  /** Width of the sticky label column in px. */
  labelWidth?: number;
  /** Vertical padding of the cells, like `DataTable`. */
  density?: Density;
  labels?: Partial<PeriodTableLabels>;
  /** Extra styles merged onto the scrolling region. */
  sx?: SxProps<Theme>;
};

const COLUMN_WIDTH = 72;
const CELL_PADDING_X = 10;
const EDITABLE_TD_CLASS = 'PeriodTable-editableCell';
const LINE_SLOT_CLASS = 'PeriodTable-lineSlot';

const ROW_SX: Record<Exclude<PeriodRowKind, 'custom'>, SxProps<Theme>> = {
  item: {},
  total: {},
  group: (theme) => ({'& > td, & > th': {backgroundColor: theme.palette.background.neutral}}),
  grandTotal: (theme) => {
    const tint = varAlpha(theme.palette.primary.mainChannel, 0.08);
    return {
      '& > td, & > th': {
        backgroundColor: theme.palette.background.paper,
        backgroundImage: `linear-gradient(${tint}, ${tint})`,
      },
    };
  },
};

const highlightSx = (theme: Theme) => ({
  backgroundColor: varAlpha(theme.palette.primary.mainChannel, 0.08),
  borderLeft: `2px solid ${theme.palette.primary.main}`,
  borderRight: `2px solid ${theme.palette.primary.main}`,
});

/**
 * A table of values over periods, e.g. a monthly statement: a sticky label column, period columns
 * under optional bands, group, subtotal and grand-total rows, and editable cells. It scrolls
 * horizontally only.
 */
export const PeriodTable = ({
  columns,
  bands,
  rows,
  labelHeader,
  highlightColumn,
  scrollToColumn,
  locale,
  formatValue,
  signColors = false,
  isCellEditable,
  isCellChanged,
  onCellClick,
  ariaLabel,
  labelWidth = 230,
  density = 'standard',
  labels,
  sx,
}: PeriodTableProps) => {
  const {emptyCell} = {...DEFAULT_LABELS, ...labels};
  const numberFormat = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const format = formatValue ?? ((value: number) => numberFormat.format(value));

  const scroller = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element || !scrollToColumn) return;
    const head = element.querySelector<HTMLElement>(`[data-column="${scrollToColumn}"]`);
    const label = element.querySelector<HTMLElement>('[data-label-column]');
    if (head && label) element.scrollLeft = head.offsetLeft - label.offsetWidth;
    // Only on mount: a later render must not move the reader's scroll position.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bandSpans = (bands ?? []).map((band) => {
    const from = columns.findIndex((column) => column.key === band.from);
    const to = columns.findIndex((column) => column.key === band.to);
    return {...band, span: from < 0 || to < 0 ? 0 : to - from + 1};
  });

  const columnSx = (key: string) => (theme: Theme) =>
    key === highlightColumn ? highlightSx(theme) : {};

  const stickySx = (theme: Theme) =>
    ({
      position: 'sticky',
      left: 0,
      zIndex: 1,
      backgroundColor: theme.palette.background.paper,
      minWidth: labelWidth,
      maxWidth: labelWidth,
      boxShadow: `1px 0 0 ${theme.palette.divider}`,
    }) as const;

  const valueColor = (value: number) => {
    if (!signColors || value === 0) return undefined;
    return value < 0 ? 'error.main' : 'success.main';
  };

  const rowName = (row: PeriodRow) =>
    row.ariaLabel ?? (typeof row.label === 'string' ? row.label : '');

  const cell = (row: PeriodRow, column: PeriodColumn) => {
    const value = row.values?.[column.key];
    const text = value == null ? '' : format(value);
    const editable = !!onCellClick && !!isCellEditable?.(row, column.key);
    return (
      <TableCell
        key={column.key}
        align={'right'}
        className={editable ? EDITABLE_TD_CLASS : undefined}
        sx={[
          {
            minWidth: COLUMN_WIDTH,
            color: value == null ? undefined : valueColor(value),
            fontWeight: row.kind === 'item' ? undefined : 700,
          },
          columnSx(column.key),
        ]}
      >
        {editable ? (
          <EditableCell
            value={text}
            onClick={(anchor) => onCellClick(row, column.key, anchor)}
            aria-label={`${rowName(row)} ${column.label}: ${text || emptyCell}`.trim()}
            changed={isCellChanged?.(row, column.key)}
          />
        ) : (
          text
        )}
      </TableCell>
    );
  };

  const labelHeaderCell = (rowSpan?: number) => (
    <TableCell data-label-column rowSpan={rowSpan} sx={[stickySx, {zIndex: 2, fontWeight: 700}]}>
      {labelHeader}
    </TableCell>
  );

  return (
    <Box
      ref={scroller}
      tabIndex={0}
      role={'region'}
      aria-label={ariaLabel}
      sx={[
        (theme) => ({
          overflowX: 'auto',
          '&:focus-visible': {outline: `2px solid ${theme.palette.primary.main}`},
          '& .MuiTableCell-root': {
            px: `${CELL_PADDING_X}px`,
            py: DENSITY_TABLE_PADDING_Y[density],
          },
          [`& .MuiTableCell-root.${EDITABLE_TD_CLASS}`]: {px: `${EDITABLE_CELL_INSET}px`},
          [`& .${EDITABLE_TD_CLASS} .MuiButtonBase-root`]: editableCellFitSx(
            theme.spacing(DENSITY_TABLE_PADDING_Y[density])
          ),
          // Controls in the label cell count as one line of text, so they never make a row taller
          // than its density; a taller control reaches into the cell padding.
          [`& .${LINE_SLOT_CLASS}`]: {
            height: '1lh',
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
          },
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Table size={'small'} sx={{borderCollapse: 'separate', whiteSpace: 'nowrap'}}>
        <TableHead>
          {bandSpans.length > 0 && (
            <TableRow>
              {labelHeaderCell(2)}
              {bandSpans.map((band) =>
                band.span ? (
                  <TableCell
                    key={band.label}
                    colSpan={band.span}
                    sx={[
                      {typography: 'caption', fontWeight: 700, color: 'text.secondary'},
                      band.highlight ? columnSx(band.from) : {},
                    ]}
                  >
                    {/* Keeps the band's name in view beside the label column while scrolling. */}
                    <Box component={'span'} sx={{position: 'sticky', left: labelWidth + 16}}>
                      {band.label}
                    </Box>
                  </TableCell>
                ) : null
              )}
            </TableRow>
          )}
          <TableRow>
            {bandSpans.length === 0 && labelHeaderCell()}
            {columns.map((column) => (
              <TableCell
                key={column.key}
                data-column={column.key}
                align={'right'}
                sx={[{fontWeight: 700}, columnSx(column.key)]}
              >
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => {
            // The totals and the grand total form one footer, set off by an accent line above it.
            const next = rows[index + 1];
            const beforeFooter =
              !!next && next.kind === 'total' && row.kind !== 'total' && row.kind !== 'grandTotal';
            const separatorSx: SxProps<Theme> = beforeFooter
              ? (theme) => ({
                  '& > td, & > th': {borderBottom: `2px solid ${theme.palette.primary.main}`},
                })
              : {};
            if (row.kind === 'custom') {
              return (
                <TableRow key={row.id} sx={separatorSx}>
                  <TableCell sx={stickySx}>
                    <Box className={LINE_SLOT_CLASS}>{row.render?.()}</Box>
                  </TableCell>
                  <TableCell colSpan={columns.length} />
                </TableRow>
              );
            }
            const rowSx = ROW_SX[row.kind];
            return (
              <TableRow key={row.id} sx={[rowSx, separatorSx] as SxProps<Theme>}>
                <TableCell
                  component={'th'}
                  scope={'row'}
                  sx={[
                    stickySx,
                    {
                      fontWeight: row.kind === 'item' ? 400 : 700,
                      pl: row.kind === 'item' ? 3 : 2,
                      whiteSpace: 'normal',
                    },
                  ]}
                >
                  <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5}}>
                    {row.labelStart && <Box className={LINE_SLOT_CLASS}>{row.labelStart}</Box>}
                    <Box sx={{flex: 1, minWidth: 0}}>{row.label}</Box>
                    {row.labelEnd && <Box className={LINE_SLOT_CLASS}>{row.labelEnd}</Box>}
                  </Box>
                </TableCell>
                {columns.map((column) => cell(row, column))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );
};
