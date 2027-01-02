import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {BulkActionsBar} from '../BulkActionsBar';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>{children}</ThemeProvider>
);

const actions = (onDelete = vi.fn()) => [{label: 'Delete', icon: 'Delete', onClick: onDelete}];

describe('BulkActionsBar', () => {
  it('shows its content while nothing is selected', () => {
    render(
      <BulkActionsBar selected={0} total={4} label={'0 selected'} actions={actions()}>
        <span>Filters</span>
      </BulkActionsBar>,
      {wrapper}
    );
    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(screen.queryByText('0 selected')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', {name: 'Delete'})).not.toBeInTheDocument();
  });

  it('shows the count and the actions once something is selected', async () => {
    const onDelete = vi.fn();
    render(
      <BulkActionsBar selected={2} total={4} label={'2 selected'} actions={actions(onDelete)}>
        <span>Filters</span>
      </BulkActionsBar>,
      {wrapper}
    );
    expect(screen.queryByText('Filters')).not.toBeInTheDocument();
    expect(screen.getByText('2 selected')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', {name: 'Delete'}));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('reflects the selection in the select-all checkbox', () => {
    const {rerender} = render(
      <BulkActionsBar selected={2} total={4} label={''} actions={[]} onSelectAll={vi.fn()} />,
      {wrapper}
    );
    const checkbox = screen.getByRole('checkbox', {name: 'Select all'});
    expect(checkbox).toHaveAttribute('data-indeterminate', 'true');
    rerender(
      <BulkActionsBar selected={4} total={4} label={''} actions={[]} onSelectAll={vi.fn()} />
    );
    expect(checkbox).toBeChecked();
    rerender(
      <BulkActionsBar selected={0} total={0} label={''} actions={[]} onSelectAll={vi.fn()} />
    );
    expect(checkbox).toBeDisabled();
  });

  it('selects all, and clears a full selection', async () => {
    const onSelectAll = vi.fn();
    const {rerender} = render(
      <BulkActionsBar
        selected={1}
        total={3}
        label={''}
        actions={[]}
        onSelectAll={onSelectAll}
        labels={{selectAll: 'Pick everything'}}
      />,
      {wrapper}
    );
    await userEvent.click(screen.getByRole('checkbox', {name: 'Pick everything'}));
    expect(onSelectAll).toHaveBeenLastCalledWith(true);
    rerender(
      <BulkActionsBar
        selected={3}
        total={3}
        label={''}
        actions={[]}
        onSelectAll={onSelectAll}
        labels={{selectAll: 'Pick everything'}}
      />
    );
    await userEvent.click(screen.getByRole('checkbox', {name: 'Pick everything'}));
    expect(onSelectAll).toHaveBeenLastCalledWith(false);
  });
});
