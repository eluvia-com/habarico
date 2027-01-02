import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import type {GridColDef} from '@mui/x-data-grid';
import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {DataGrid} from '../DataGrid';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>{children}</ThemeProvider>
);

type Row = {id: number; name: string};
const ROWS: Row[] = [
  {id: 1, name: 'Alpha'},
  {id: 2, name: 'Bravo'},
  {id: 3, name: 'Charlie'},
];
const COLUMNS: GridColDef<Row>[] = [{field: 'name', headerName: 'Name', width: 160}];

const handleOf = (name: string) => {
  const row = screen.getByText(name).closest('[role="row"]') as HTMLElement;
  return within(row).getByRole('button', {name: 'Drag to reorder'});
};

describe('DataGrid row reorder', () => {
  it('adds no handle column without onRowOrderChange', () => {
    render(<DataGrid rows={ROWS} columns={COLUMNS} />, {wrapper});
    expect(screen.queryByRole('button', {name: 'Drag to reorder'})).not.toBeInTheDocument();
  });

  it('puts a named drag handle in front of every row', () => {
    render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        onRowOrderChange={vi.fn()}
        labels={{dragHandle: 'Move row'}}
      />,
      {wrapper}
    );
    expect(screen.getAllByRole('button', {name: 'Move row'})).toHaveLength(3);
  });

  it('moves a row with the arrow keys on its handle', async () => {
    const onRowOrderChange = vi.fn();
    render(<DataGrid rows={ROWS} columns={COLUMNS} onRowOrderChange={onRowOrderChange} />, {
      wrapper,
    });
    handleOf('Bravo').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(onRowOrderChange).toHaveBeenLastCalledWith(2, 2);
    await userEvent.keyboard('{ArrowUp}');
    expect(onRowOrderChange).toHaveBeenLastCalledWith(2, 0);
  });

  it('does not move the first row up or the last row down', async () => {
    const onRowOrderChange = vi.fn();
    render(<DataGrid rows={ROWS} columns={COLUMNS} onRowOrderChange={onRowOrderChange} />, {
      wrapper,
    });
    handleOf('Alpha').focus();
    await userEvent.keyboard('{ArrowUp}');
    handleOf('Charlie').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(onRowOrderChange).not.toHaveBeenCalled();
  });

  it('turns column sorting off', () => {
    render(
      <DataGrid
        rows={ROWS}
        columns={[{...COLUMNS[0], sortable: true}]}
        onRowOrderChange={vi.fn()}
      />,
      {wrapper}
    );
    const header = screen.getByRole('columnheader', {name: 'Name'});
    expect(header).not.toHaveClass('MuiDataGrid-columnHeader--sortable');
  });
});
