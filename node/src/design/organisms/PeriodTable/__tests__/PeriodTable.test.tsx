import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {type PeriodRow, PeriodTable} from '../PeriodTable';

const theme = createLightTheme();
const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

const COLUMNS = [
  {key: '2026-01', label: 'Jan'},
  {key: '2026-02', label: 'Feb'},
  {key: '2026-03', label: 'Mar'},
];

const ROWS: PeriodRow[] = [
  {id: 'income', kind: 'group', label: 'Income'},
  {id: 'rent', kind: 'item', label: 'Rent', values: {'2026-01': 1200, '2026-02': 1250}},
  {id: 'costs', kind: 'item', label: 'Costs', values: {'2026-01': -400, '2026-02': 0}},
  {id: 'net', kind: 'grandTotal', label: 'Net', values: {'2026-01': 800, '2026-02': 850}},
  {id: 'add', kind: 'custom', render: () => <button type={'button'}>Add row</button>},
];

const base = {
  columns: COLUMNS,
  rows: ROWS,
  labelHeader: 'Item',
  ariaLabel: 'Cash flow',
  locale: 'en-US',
};

describe('PeriodTable', () => {
  it('renders the rows under their period columns in a named region', () => {
    render(<PeriodTable {...base} />, {wrapper});
    const region = screen.getByRole('region', {name: 'Cash flow'});
    expect(within(region).getByRole('columnheader', {name: 'Item'})).toBeInTheDocument();
    expect(within(region).getByRole('columnheader', {name: 'Feb'})).toBeInTheDocument();
    expect(within(region).getByRole('rowheader', {name: 'Rent'})).toBeInTheDocument();
    expect(within(region).getByText('1,250')).toBeInTheDocument();
    expect(within(region).getByRole('button', {name: 'Add row'})).toBeInTheDocument();
  });

  it('puts bands over the columns they span', () => {
    render(
      <PeriodTable
        {...base}
        bands={[
          {label: 'Actual', from: '2026-01', to: '2026-02'},
          {label: 'Forecast', from: '2026-03', to: '2026-03'},
        ]}
      />,
      {wrapper}
    );
    expect(screen.getByRole('columnheader', {name: 'Actual'})).toHaveAttribute('colspan', '2');
    expect(screen.getByRole('columnheader', {name: 'Forecast'})).toHaveAttribute('colspan', '1');
  });

  it('formats values by the locale or formatValue', () => {
    const {rerender} = render(<PeriodTable {...base} locale={'de-DE'} />, {wrapper});
    expect(screen.getByText('1.250')).toBeInTheDocument();
    rerender(<PeriodTable {...base} formatValue={(value) => `$${value}`} />);
    expect(screen.getByText('$1250')).toBeInTheDocument();
  });

  it('colours values by sign with signColors', () => {
    render(<PeriodTable {...base} signColors />, {wrapper});
    expect(screen.getByText('-400')).toHaveStyle({color: theme.palette.error.main});
    expect(screen.getByText('1,200')).toHaveStyle({color: theme.palette.success.main});
  });

  it('makes editable cells buttons named after the row and column', async () => {
    const onCellClick = vi.fn();
    render(
      <PeriodTable
        {...base}
        isCellEditable={(row) => row.kind === 'item'}
        onCellClick={onCellClick}
        labels={{emptyCell: 'blank'}}
      />,
      {wrapper}
    );
    await userEvent.click(screen.getByRole('button', {name: 'Rent Jan: 1,200'}));
    expect(onCellClick).toHaveBeenCalledWith(ROWS[1], '2026-01', expect.any(HTMLElement));
    expect(screen.getByRole('button', {name: 'Rent Mar: blank'})).toBeInTheDocument();
    expect(screen.queryByRole('button', {name: /^Net/})).not.toBeInTheDocument();
  });

  it('marks changed editable cells', () => {
    render(
      <PeriodTable
        {...base}
        isCellEditable={(row) => row.kind === 'item'}
        isCellChanged={(row, column) => row.id === 'rent' && column === '2026-02'}
        onCellClick={vi.fn()}
      />,
      {wrapper}
    );
    expect(screen.getByRole('button', {name: 'Rent Feb: 1,250'})).toHaveStyle({
      borderStyle: 'solid',
    });
    expect(screen.getByRole('button', {name: 'Rent Jan: 1,200'})).toHaveStyle({
      borderStyle: 'dashed',
    });
  });
});
