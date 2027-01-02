import React, {useState} from 'react';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import {Panel} from '../../molecules/Panel';
import {PanelContent} from '../../molecules/PanelContent';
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

/** Editable forecast cells: click one to add 100 (a real app anchors an editor to it). */
export const EditableCells: Story = {
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
  render: () => <EditableDemo />,
};

/** `custom` rows carry their own content, e.g. an add-row control; labels can hold controls. */
export const CustomRows: Story = {
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Panel>
      <PanelContent paddingSize={'none'}>
        <PeriodTable
          columns={COLUMNS.slice(0, 6)}
          rows={[
            ...ROWS.slice(0, 3),
            {
              id: 'add',
              kind: 'custom',
              render: () => (
                <button type={'button'} style={{font: 'inherit'}}>
                  + New row
                </button>
              ),
            },
          ]}
          labelHeader={'Item'}
          ariaLabel={'Income'}
          locale={'en-US'}
        />
      </PanelContent>
    </Panel>
  ),
};
