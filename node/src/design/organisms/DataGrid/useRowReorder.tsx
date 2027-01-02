import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {SxProps, Theme} from '@mui/material';
import {
  type GridColDef,
  type GridRowClassNameParams,
  type GridRowId,
  type GridValidRowModel,
  gridPaginationModelSelector,
} from '@mui/x-data-grid';
import type {DataGridApiRef} from './DataGridContext';
import {RowHandle} from './RowHandle';
import {DRAGGED_ROW_CLASS, DRAG_FIELD, DRAG_HANDLE_ATTR} from './constants';

type Drag = {id: GridRowId; index: number};

type UseRowReorderArgs<R extends GridValidRowModel> = {
  apiRef: DataGridApiRef;
  rows: readonly R[] | undefined;
  getRowId?: (row: R) => GridRowId;
  onRowOrderChange?: (id: GridRowId, index: number) => void;
  label: string;
};

/**
 * Row reordering for the community grid, which has none: a leading handle column, the rows
 * re-ordered live while a row is dragged, and the dragged row's class and highlight.
 */
export const useRowReorder = <R extends GridValidRowModel>({
  apiRef,
  rows,
  getRowId,
  onRowOrderChange,
  label,
}: UseRowReorderArgs<R>) => {
  const [drag, setDragState] = useState<Drag | null>(null);
  // Mirrors `drag` for the stop handler, which must not act inside a state updater.
  const dragRef = useRef(drag);
  const setDrag = (next: Drag | null) => {
    if (next?.id === dragRef.current?.id && next?.index === dragRef.current?.index) return;
    dragRef.current = next;
    setDragState(next);
  };
  // The row whose handle gets the focus back once a keyboard move re-renders the rows.
  const focusIdRef = useRef<GridRowId | null>(null);

  useEffect(() => {
    const focusId = focusIdRef.current;
    if (focusId == null) return;
    focusIdRef.current = null;
    const root = apiRef.current?.rootElementRef?.current;
    root
      ?.querySelector<HTMLElement>(
        `.MuiDataGrid-row[data-id="${String(focusId)}"] [${DRAG_HANDLE_ATTR}]`
      )
      ?.focus();
  }, [apiRef, rows]);

  const idOf = (row: R): GridRowId => (getRowId ? getRowId(row) : (row.id as GridRowId));
  const indexOf = (id: GridRowId) => (rows ?? []).findIndex((row) => idOf(row) === id);

  // The target is the page's first index plus the number of other rendered rows whose middle lies
  // above the pointer.
  const move = (id: GridRowId, handle: HTMLElement, y: number) => {
    const grid = handle.closest('.MuiDataGrid-root');
    if (!grid || !rows) return;
    const others = Array.from(grid.querySelectorAll<HTMLElement>('.MuiDataGrid-row[data-id]'))
      .filter((row) => row.dataset.id !== String(id))
      .map((row) => row.getBoundingClientRect());
    const above = others.filter((rect) => rect.top + rect.height / 2 < y).length;
    const page = apiRef.current ? gridPaginationModelSelector(apiRef) : undefined;
    const offset = page ? page.page * page.pageSize : 0;
    setDrag({id, index: Math.min(offset + above, rows.length - 1)});
  };

  const handlers = {
    start: (id: GridRowId) => setDrag({id, index: indexOf(id)}),
    move,
    stop: (id: GridRowId) => {
      const current = dragRef.current;
      setDrag(null);
      if (current && indexOf(id) !== current.index) onRowOrderChange?.(id, current.index);
    },
    step: (id: GridRowId, step: -1 | 1) => {
      const target = indexOf(id) + step;
      if (!rows || target < 0 || target >= rows.length) return;
      focusIdRef.current = id;
      onRowOrderChange?.(id, target);
    },
  };
  // The column stays one object across renders, so the grid keeps its column state; its cells
  // reach the current rows and callback through this ref.
  const handlersRef = useRef(handlers);
  useLayoutEffect(() => {
    handlersRef.current = handlers;
  });

  const dragColumn = useMemo<GridColDef<R>>(
    () => ({
      field: DRAG_FIELD,
      headerName: '',
      width: 44,
      sortable: false,
      filterable: false,
      hideable: false,
      resizable: false,
      disableColumnMenu: true,
      disableReorder: true,
      renderCell: ({id}) => (
        <RowHandle
          label={label}
          onStart={() => handlersRef.current.start(id)}
          onMove={(handle, y) => handlersRef.current.move(id, handle, y)}
          onStop={() => handlersRef.current.stop(id)}
          onStep={(step) => handlersRef.current.step(id, step)}
        />
      ),
    }),
    [label]
  );

  if (!onRowOrderChange || !rows) {
    return {enabled: false as const};
  }

  const shownRows = (() => {
    if (!drag) return rows;
    const moved = rows.find((row) => idOf(row) === drag.id);
    if (!moved) return rows;
    const rest = rows.filter((row) => idOf(row) !== drag.id);
    return [...rest.slice(0, drag.index), moved, ...rest.slice(drag.index)];
  })();

  const rowClassName = (params: GridRowClassNameParams<R>) =>
    drag?.id === params.id ? DRAGGED_ROW_CLASS : '';

  const sx: SxProps<Theme> = (theme) => ({
    [`& .${DRAGGED_ROW_CLASS}`]: {
      backgroundColor: theme.palette.background.paper,
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: -2,
      boxShadow: theme.customShadows.dropdown,
      position: 'relative',
      zIndex: 1,
    },
    // While a row is dragged no row takes the pointer, so none shows the hover highlight.
    ...(drag && {
      cursor: 'grabbing',
      '& .MuiDataGrid-row': {pointerEvents: 'none'},
    }),
  });

  return {enabled: true as const, shownRows, dragColumn, rowClassName, sx};
};
