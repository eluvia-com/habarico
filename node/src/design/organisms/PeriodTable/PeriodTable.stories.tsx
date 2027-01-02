import React, {useState} from 'react';
import {Button, IconButton, InputBase} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import {Icon, IconType} from '../../atoms/Icon';
import {DENSITY_TABLE_PADDING_Y} from '../../constants';
import {Panel} from '../../molecules/Panel';
import {PanelContent} from '../../molecules/PanelContent';
import {editableCellFitSx} from '../../utils/editableCell';
import {type PeriodRow, PeriodTable} from './PeriodTable';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLUMNS = MONTHS.map((label, index) => ({
  key: `2026-${String(index + 1).padStart(2, '0')}`,
  label,
}));
const keyOf = (month: number) => COLUMNS[month - 1].key;

const series = (base: number, step: number) =>
  Object.fromEntries(COLUMNS.map((column, index) => [column.key, base + step * index]));

const sum = (...rows: Record<string, number>[]) =>
  Object.fromEntries(COLUMNS.map((c) => [c.key, rows.reduce((total, r) => total + r[c.key], 0)]));

const rent = series(12400, 150);
const parking = series(900, 0);
const maintenance = series(-3100, -40);
const utilities = series(-1800, 25);
const income = sum(rent, parking);
const costs = sum(maintenance, utilities);

const ROWS: PeriodRow[] = [
  {id: 'income', kind: 'group', label: 'Income', values: income},
  {id: 'rent', kind: 'item', label: 'Rent', values: rent},
  {id: 'parking', kind: 'item', label: 'Parking', values: parking},
  {id: 'costs', kind: 'group', label: 'Costs', values: costs},
  {id: 'maintenance', kind: 'item', label: 'Maintenance', values: maintenance},
  {id: 'utilities', kind: 'item', label: 'Utilities', values: utilities},
  {id: 'total-income', kind: 'total', label: 'Total income', values: income},
  {id: 'total-costs', kind: 'total', label: 'Total costs', values: costs},
  {id: 'net', kind: 'grandTotal', label: 'Net cash flow', values: sum(income, costs)},
];

const BANDS = [
  {label: 'Actual', from: keyOf(1), to: keyOf(10)},
  {label: 'Current month', from: keyOf(11), to: keyOf(11), highlight: true},
  {label: 'Forecast', from: keyOf(12), to: keyOf(12)},
];

const EditableDemo = () => {
  const [rows, setRows] = useState(ROWS);
  return (
    <Panel>
      <PanelContent paddingSize={'none'}>
        <PeriodTable
          columns={COLUMNS}
          bands={BANDS}
          rows={rows}
          labelHeader={'Item'}
          ariaLabel={'Forecast'}
          highlightColumn={keyOf(11)}
          locale={'en-US'}
          isCellEditable={(row, column) => row.kind === 'item' && column >= keyOf(11)}
          isCellChanged={(row, column) =>
            row.values?.[column] !== ROWS.find((r) => r.id === row.id)?.values?.[column]
          }
          onCellClick={(row, column) =>
            setRows((current) =>
              current.map((r) =>
                r.id === row.id
                  ? {...r, values: {...r.values, [column]: (r.values?.[column] ?? 0) + 100}}
                  : r
              )
            )
          }
        />
      </PanelContent>
    </Panel>
  );
};

const meta = {
  title: 'design/organisms/PeriodTable',
  component: PeriodTable,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A table of values over periods, e.g. a monthly statement: a sticky label column, ' +
          'period columns under optional `bands`, `group` rows, `total` rows set off as a footer, ' +
          'a tinted `grandTotal` and `custom` rows. `highlightColumn` frames the open period and ' +
          '`scrollToColumn` scrolls to a column on mount; `isCellEditable` + `onCellClick` turn ' +
          'cells into buttons that anchor an editor. Values use the `locale` number format unless ' +
          '`formatValue` is given, and `signColors` tints negatives and positives. It scrolls ' +
          'horizontally only.',
      },
    },
    controls: {include: ['signColors', 'density']},
  },
  argTypes: {
    signColors: {control: 'boolean'},
    density: {control: 'inline-radio', options: ['compact', 'standard', 'comfortable']},
  },
  args: {
    columns: COLUMNS,
    bands: BANDS,
    rows: ROWS,
    labelHeader: 'Item',
    ariaLabel: 'Cash flow',
    highlightColumn: keyOf(11),
    scrollToColumn: keyOf(6),
    locale: 'en-US',
    signColors: false,
    density: 'standard',
  },
  decorators: [padDecorator],
} satisfies Meta<typeof PeriodTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A year of cash flow, scrolled to June on mount, with November framed as the open month. */
export const Playground: Story = {
  render: (args) => (
    <Panel>
      <PanelContent paddingSize={'none'}>
        <PeriodTable {...args} />
      </PanelContent>
    </Panel>
  ),
};

/**
 * Editable forecast cells in the shared `EditableCell` frame: click one to add 100 (a real app
 * anchors an editor to it); `isCellChanged` marks the values that differ from the loaded ones.
 */
export const EditableCells: Story = {
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
  render: () => <EditableDemo />,
};

const SIX_MONTHS = COLUMNS.slice(0, 6);
const emptyValues = () => Object.fromEntries(SIX_MONTHS.map((column) => [column.key, 0]));

type OneOff = {id: number; name: string; values: Record<string, number>};

type RowNameProps = {
  name: string;
  autoFocus: boolean;
  /** Saves the trimmed name; an empty one keeps the previous name. */
  onCommit: (name: string) => void;
};

/** A row's name edited in place: reads as text, framed on hover and focus. */
/** Density of the custom rows demo, shared by the table and its name fields. */
const CUSTOM_ROWS_DENSITY = 'standard';

const RowName = ({name, autoFocus, onCommit}: RowNameProps) => {
  const [draft, setDraft] = useState(name);
  const [savedName, setSavedName] = useState(name);
  if (name !== savedName) {
    setSavedName(name);
    setDraft(name);
  }
  return (
    <InputBase
      value={draft}
      autoFocus={autoFocus}
      placeholder={'Item name'}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => onCommit(draft.trim())}
      onKeyDown={(event) => {
        if (event.key === 'Enter') (event.target as HTMLInputElement).blur();
        if (event.key === 'Escape') setDraft(name);
      }}
      inputProps={{'aria-label': name ? `Name of ${name}` : 'Name of the new item'}}
      sx={(theme) => ({
        width: '100%',
        font: 'inherit',
        px: 0.5,
        // As tall as the editable cells beside it, fitted into the cell padding of the table's density.
        ...editableCellFitSx(theme.spacing(DENSITY_TABLE_PADDING_Y[CUSTOM_ROWS_DENSITY])),
        '& input': {p: 0},
        borderRadius: `${theme.radius.sm}px`,
        border: '1px solid transparent',
        '&:hover': {borderColor: theme.palette.divider},
        '&.Mui-focused': {borderColor: theme.palette.primary.main},
      })}
    />
  );
};

const CustomRowsDemo = () => {
  const [items, setItems] = useState<OneOff[]>([
    {id: 1, name: 'Roof repair', values: {...emptyValues(), [keyOf(3)]: -4200}},
    {id: 2, name: 'Insurance payout', values: {...emptyValues(), [keyOf(4)]: 3000}},
  ]);
  // The new row whose name field takes the focus.
  const [focusId, setFocusId] = useState<number | null>(null);
  const add = () => {
    const id = Math.max(0, ...items.map((item) => item.id)) + 1;
    setItems((current) => [...current, {id, name: '', values: emptyValues()}]);
    setFocusId(id);
  };
  // A name left empty keeps the previous one; a new row that never got one is dropped.
  const rename = (id: number, name: string) => {
    setFocusId(null);
    setItems((current) =>
      current
        .map((item) => (item.id === id && name ? {...item, name} : item))
        .filter((item) => item.name !== '')
    );
  };
  const remove = (id: number) => setItems((current) => current.filter((item) => item.id !== id));
  const bump = (id: number, column: string) =>
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {...item, values: {...item.values, [column]: item.values[column] - 100}}
          : item
      )
    );
  const total = Object.fromEntries(
    SIX_MONTHS.map((column) => [
      column.key,
      items.reduce((sum, item) => sum + item.values[column.key], 0),
    ])
  );

  const rows: PeriodRow[] = [
    {id: 'one-offs', kind: 'group', label: 'One-off items', values: total},
    ...items.map<PeriodRow>((item) => ({
      id: `item-${item.id}`,
      kind: 'item',
      label: (
        <RowName
          name={item.name}
          autoFocus={focusId === item.id}
          onCommit={(name) => rename(item.id, name)}
        />
      ),
      ariaLabel: item.name || 'New item',
      values: item.values,
      labelEnd: (
        <IconButton
          size={'small'}
          sx={{p: 0.25}}
          aria-label={`Delete ${item.name || 'new item'}`}
          onClick={() => remove(item.id)}
        >
          <Icon icon={IconType.Close} size={16} />
        </IconButton>
      ),
    })),
    {
      id: 'add-row',
      kind: 'custom',
      render: () => (
        <Button
          size={'small'}
          startIcon={<Icon icon={IconType.Add} size={16} />}
          onClick={add}
          sx={{py: 0}}
        >
          New row
        </Button>
      ),
    },
    {id: 'net', kind: 'grandTotal', label: 'Net one-offs', values: total},
  ];

  return (
    <Panel>
      <PanelContent paddingSize={'none'}>
        <PeriodTable
          density={CUSTOM_ROWS_DENSITY}
          columns={SIX_MONTHS}
          rows={rows}
          labelHeader={'Item'}
          ariaLabel={'One-off items'}
          locale={'en-US'}
          signColors
          isCellEditable={(row) => row.kind === 'item'}
          onCellClick={(row, column) => bump(Number(row.id.replace('item-', '')), column)}
        />
      </PanelContent>
    </Panel>
  );
};

/**
 * A `custom` row renders its own content across the label cell — here the "New row" button at the
 * end of a group. A row's `label` can be any node, here a name edited in place (Enter or leaving
 * the field saves it, Escape reverts it; a new row left without a name is dropped), with
 * `ariaLabel` naming its editable cells; `labelStart` / `labelEnd` put controls beside the label,
 * here a delete button. The table only renders the rows; adding, renaming, deleting and editing
 * change the page's state, and the totals follow it. Click a value to subtract 100.
 */
export const CustomRows: Story = {
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
  render: () => <CustomRowsDemo />,
};
