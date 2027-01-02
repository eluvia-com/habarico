import React, {useState} from 'react';
import {Box, Chip, Typography} from '@mui/material';
import type {GridColDef} from '@mui/x-data-grid';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import type {ColorType} from '../../_storyKit';
import {IconType} from '../../atoms/Icon';
import {ButtonDefinition, ButtonsStack} from '../../molecules/ButtonsStack';
import {Panel} from '../../molecules/Panel';
import {PanelContent} from '../../molecules/PanelContent';
import {PanelHeader} from '../../molecules/PanelHeader';
import {DataGrid} from './DataGrid';
import {DataGridProvider} from './DataGridProvider';
import {DataGridToolbar} from './DataGridToolbar';
import {CHANGED_CELL_CLASS} from './constants';
import {rowColorClass} from './tinting';

/* -- sample "owners" data -- */

type Owner = {
  id: number;
  clientNumber: string;
  clientType: string;
  name: string;
  complete: boolean;
  lead: boolean;
  inSjm: boolean;
  share: string;
  status?: ColorType;
  coOwner?: string;
};

const OWNERS: Owner[] = [
  {
    id: 1,
    clientNumber: '100712',
    clientType: 'Individual',
    name: 'Dr. Peter Harris',
    complete: true,
    lead: true,
    inSjm: false,
    share: '1 / 1',
  },
  {
    id: 2,
    clientNumber: '100713',
    clientType: 'Individual',
    name: 'Jane Newman',
    coOwner: 'Paul Newman',
    complete: true,
    lead: false,
    inSjm: true,
    share: '1 / 2',
  },
  {
    id: 3,
    clientNumber: '100714',
    clientType: 'Company',
    name: 'Acme Ltd.',
    complete: false,
    lead: false,
    inSjm: false,
    share: '1 / 2',
  },
  {
    id: 4,
    clientNumber: '100715',
    clientType: 'Individual',
    name: 'Charles Ford',
    complete: true,
    lead: false,
    inSjm: false,
    share: '1 / 4',
  },
];

const OWNER_COLUMNS: GridColDef<Owner>[] = [
  {field: 'clientNumber', headerName: 'Client no.', width: 110},
  {field: 'clientType', headerName: 'Type', width: 120},
  {
    field: 'name',
    headerName: 'Name',
    flex: 1,
    minWidth: 180,
    // One owner has a co-owner shown on a second line — with `getRowHeight={() => 'auto'}` the row
    // grows and everything stays vertically centered (the padding comes from the cell, per density).
    renderCell: (params) => (
      <Box>
        <Typography variant={'body2'}>{params.row.name}</Typography>
        {params.row.coOwner && (
          <Typography variant={'body2'} sx={{color: 'text.secondary'}}>
            {params.row.coOwner}
          </Typography>
        )}
      </Box>
    ),
  },
  {
    field: 'complete',
    headerName: 'Complete',
    width: 120,
    sortable: false,
    renderCell: (params) => (
      <Chip
        size={'small'}
        variant={'soft'}
        color={params.row.complete ? 'success' : 'default'}
        label={params.row.complete ? 'Yes' : 'No'}
      />
    ),
  },
  {field: 'lead', headerName: 'Lead', width: 90, valueFormatter: (value) => (value ? 'Yes' : 'No')},
  {
    field: 'inSjm',
    headerName: 'In joint estate',
    width: 130,
    valueFormatter: (value) => (value ? 'Yes' : 'No'),
  },
  {field: 'share', headerName: 'Co-ownership share', width: 160},
];

const noop = () => {};

/** The two per-row actions from the mockup — a stats view and an edit button. */
const OWNER_ACTIONS: ButtonDefinition[] = [
  {label: 'Statistics', icon: IconType.BarChart, onClick: noop},
  {label: 'Edit', icon: IconType.Edit, onClick: noop},
];

const OwnerActions = () => (
  <ButtonsStack surface={'iconButton'} buttons={OWNER_ACTIONS} size="small" />
);

const meta: Meta<typeof DataGrid> = {
  title: 'design/organisms/DataGrid',
  component: DataGrid,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A thin, presentational restyle of **MUI X DataGrid (Community)** for full relations ' +
          '(linked clients, contracts, documents) that have their own edit forms — as opposed to ' +
          'the simpler `DataTable` for nested objects edited in bulk. It owns pagination, sorting, ' +
          'columns and per-row actions in a right-pinned column, and it can stand alone as a view. ' +
          'Pure pass-through: every MUI X prop works; it only adds `rowActions`, row reordering ' +
          '(`onRowOrderChange`), the redesign style ' +
          '(neutral header band, hover/selected tints, per-row `color-*` tinting) and sensible ' +
          'defaults (single-click selection, no column menu/filter, auto height). Backend filters ' +
          'are out of scope. Compose the separate **`DataGridToolbar`** (columns / fit / reset sort; ' +
          '`size` and `labels`) by wrapping both in a **`DataGridProvider`** that shares the grid API.',
      },
    },
    controls: {include: ['density', 'stripedRows', 'checkboxSelection', 'disableRowHighlight']},
  },
  argTypes: {
    density: {control: 'inline-radio', options: ['compact', 'standard', 'comfortable']},
    stripedRows: {control: 'boolean'},
    checkboxSelection: {control: 'boolean'},
    disableRowHighlight: {control: 'boolean'},
  },
  args: {
    density: 'standard',
    stripedRows: false,
    checkboxSelection: false,
    disableRowHighlight: false,
  },
  decorators: [padDecorator],
};

export default meta;

type Story = StoryObj<typeof DataGrid>;

/** Interactive instance — sorting, pagination and single-click row selection. */
export const Playground: Story = {
  // Only the (non-generic) control props are forwarded — spreading all `args` into `DataGrid<Owner>`
  // trips the generic row-type inference.
  render: ({density, stripedRows, checkboxSelection, disableRowHighlight}) => (
    <DataGrid<Owner>
      columns={OWNER_COLUMNS}
      rows={OWNERS}
      density={density}
      stripedRows={stripedRows}
      checkboxSelection={checkboxSelection}
      disableRowHighlight={disableRowHighlight}
      getRowHeight={() => 'auto'}
    />
  ),
};

/**
 * With per-row actions — the right-pinned actions column. Buttons sit at 30% opacity and go
 * full opacity on row hover/selection; the column stays pinned while the grid scrolls sideways.
 * No `actionsWidth` is passed here, so the column is measured to fit the rendered buttons, and a
 * flexible spacer keeps it flush against the grid's right edge.
 */
export const RowWithActions: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <DataGrid<Owner>
      columns={OWNER_COLUMNS}
      rows={OWNERS}
      rowActions={() => <OwnerActions />}
      getRowHeight={() => 'auto'}
    />
  ),
};

/**
 * Striped rows — a subtle `action.hover` zebra on every other row (including the pinned actions
 * cell). The primary hover/selected tint still wins on interaction, and semantic-tinted rows opt out.
 */
export const RowStriped: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <DataGrid<Owner>
      columns={OWNER_COLUMNS}
      rows={OWNERS}
      stripedRows
      rowActions={() => <OwnerActions />}
      getRowHeight={() => 'auto'}
    />
  ),
};

/** Selection — checkboxes plus a stronger tint on the selected rows. */
export const RowSelection: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <DataGrid<Owner>
      columns={OWNER_COLUMNS}
      rows={OWNERS}
      checkboxSelection
      getRowHeight={() => 'auto'}
    />
  ),
};

/**
 * Per-row semantic tinting — return a `color-*` class from `getRowClassName` (here from a row's
 * `status`) to tint the row, as in a list of management contracts. The pinned actions column is excluded.
 * The hover/selected highlight is disabled (`disableRowHighlight`) so it doesn't fight the row tints.
 */
export const RowTinting: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => {
    const rows: Owner[] = [
      {...OWNERS[0], status: 'success'},
      {...OWNERS[1], status: 'warning'},
      {...OWNERS[2], status: 'error'},
      {...OWNERS[3]},
    ];
    return (
      <DataGrid<Owner>
        columns={OWNER_COLUMNS}
        rows={rows}
        rowActions={() => <OwnerActions />}
        disableRowHighlight
        getRowClassName={(params) => (params.row.status ? rowColorClass(params.row.status) : '')}
        getRowHeight={() => 'auto'}
      />
    );
  },
};

const ReorderDemo = () => {
  const [rows, setRows] = useState(OWNERS);
  const move = (id: unknown, index: number) =>
    setRows((current) => {
      const moved = current.find((row) => row.id === id);
      if (!moved) return current;
      const rest = current.filter((row) => row.id !== id);
      return [...rest.slice(0, index), moved, ...rest.slice(index)];
    });
  return (
    <DataGrid<Owner>
      columns={OWNER_COLUMNS}
      rows={rows}
      onRowOrderChange={move}
      getRowHeight={() => 'auto'}
    />
  );
};

/**
 * Row reordering — `onRowOrderChange` adds a leading column of drag handles. Drag a row by its
 * handle (the rows move live and the dragged one is highlighted) or focus a handle and press the
 * up and down arrows; the callback gets the row id and its new index in `rows`. It turns column
 * sorting and virtualization off, and a row moves only within the current page.
 */
export const RowReorder: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => <ReorderDemo />,
};

/**
 * Inside a `Panel` with a composed toolbar — the toolbar lives in the `PanelHeader` actions slot
 * yet drives the grid via the shared `DataGridProvider` (an "Owners" panel). `PanelContent`
 * is full-bleed so the grid meets the panel edges.
 */
export const InPanel: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <DataGridProvider>
      <Panel sx={{maxWidth: 860}}>
        <PanelHeader label={'Owners'} icon={IconType.Group} actions={<DataGridToolbar />} />
        <PanelContent paddingSize={'none'}>
          <DataGrid<Owner>
            columns={OWNER_COLUMNS}
            rows={OWNERS}
            rowActions={() => <OwnerActions />}
            getRowHeight={() => 'auto'}
          />
        </PanelContent>
      </Panel>
    </DataGridProvider>
  ),
};

type Rate = {id: number; supplier: string; jan: number; feb: number; mar: number};

const RATES: Rate[] = [
  {id: 1, supplier: 'Northwind Energy', jan: 312, feb: 318, mar: 320},
  {id: 2, supplier: 'Riverside Heat', jan: 298, feb: 298, mar: 305},
  {id: 3, supplier: 'Maple Utilities', jan: 325, feb: 331, mar: 331},
];

const MONTH_FIELDS = ['jan', 'feb', 'mar'] as const;

const EditingDemo = () => {
  const [rows, setRows] = useState(RATES);
  const changed = (row: Rate, field: (typeof MONTH_FIELDS)[number]) =>
    row[field] !== RATES.find((rate) => rate.id === row.id)?.[field];
  const columns: GridColDef<Rate>[] = [
    {field: 'supplier', headerName: 'Supplier', width: 200},
    ...MONTH_FIELDS.map<GridColDef<Rate>>((field) => ({
      field,
      headerName: field[0].toUpperCase() + field.slice(1),
      type: 'number',
      width: 110,
      editable: true,
      sortable: false,
      cellClassName: ({row}) => (changed(row, field) ? CHANGED_CELL_CLASS : ''),
    })),
  ];
  return (
    <DataGrid<Rate>
      columns={columns}
      rows={rows}
      hideFooter
      getRowHeight={() => 'auto'}
      processRowUpdate={(next) => {
        setRows((current) => current.map((row) => (row.id === next.id ? next : row)));
        return next;
      }}
    />
  );
};

/**
 * Editable cells — columns with MUI X `editable: true` get the shared editable-cell frame: dashed
 * at rest, solid while edited. Double-click a rate or start typing on a focused one, then press
 * Enter; `processRowUpdate` saves it. A column's `cellClassName` returning `CHANGED_CELL_CLASS`
 * marks a value changed but not yet saved (here: differing from the loaded rate).
 */
export const EditableCells: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => <EditingDemo />,
};

/** Empty state — a configurable `emptyMessage` centered on a `background.paper` surface. */
export const Empty: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <DataGrid<Owner> columns={OWNER_COLUMNS} rows={[]} emptyMessage={'No owners found'} />
  ),
};
