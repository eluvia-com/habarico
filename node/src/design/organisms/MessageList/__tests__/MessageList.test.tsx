import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {MessageSummary} from '../../MessageListItem/types';
import {MessageList} from '../MessageList';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>{children}</ThemeProvider>
);

const message = (id: number, extra: Partial<MessageSummary> = {}): MessageSummary => ({
  id,
  sender: `Sender ${id}`,
  subject: `Subject ${id}`,
  preview: `Preview ${id}`,
  time: '10:00',
  ...extra,
});

describe('MessageList', () => {
  it('toggles the selection without opening the item', async () => {
    const onSelectionChange = vi.fn();
    const onItemClick = vi.fn();
    render(
      <MessageList
        items={[message(1), message(2)]}
        selected={[1]}
        onSelectionChange={onSelectionChange}
        onItemClick={onItemClick}
      />,
      {wrapper}
    );
    await userEvent.click(screen.getByRole('checkbox', {name: 'Select: Subject 2'}));
    expect(onSelectionChange).toHaveBeenLastCalledWith([1, 2]);
    await userEvent.click(screen.getByRole('checkbox', {name: 'Select: Subject 1'}));
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it('pages the items', async () => {
    const items = [1, 2, 3].map((id) => message(id));
    render(<MessageList items={items} defaultPageSize={2} pageSizeOptions={[2]} />, {wrapper});
    const list = () => within(screen.getByRole('list'));
    expect(list().getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('1–2 of 3')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', {name: /next page/i}));
    expect(list().getAllByRole('listitem')).toHaveLength(1);
    expect(list().getByText('Subject 3')).toBeInTheDocument();
  });

  it('shows the empty label without items', () => {
    render(<MessageList items={[]} labels={{empty: 'Nothing here.'}} />, {wrapper});
    expect(screen.getByText('Nothing here.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
