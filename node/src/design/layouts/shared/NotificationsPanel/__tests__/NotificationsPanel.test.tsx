import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {MessageSummary} from '../../../../organisms/MessageListItem/types';
import {NotificationsPanel} from '../NotificationsPanel';

const items: MessageSummary[] = [1, 2, 3].map((id) => ({
  id,
  sender: `Sender ${id}`,
  subject: `Subject ${id}`,
  preview: `Preview ${id}`,
  time: '10:00',
  unread: id !== 3,
}));

const renderPanel = (props: Partial<React.ComponentProps<typeof NotificationsPanel>> = {}) =>
  render(
    <ThemeProvider theme={createLightTheme()}>
      <NotificationsPanel open onClose={() => {}} items={items} {...props} />
    </ThemeProvider>
  );

describe('NotificationsPanel', () => {
  it('lists the items and counts the unread in the subtitle', () => {
    renderPanel();
    const dialog = screen.getByRole('dialog', {name: 'Notifications'});
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(3);
    expect(within(dialog).getByText('2 unread')).toBeInTheDocument();
  });

  it('calls onItemClick with the clicked item', async () => {
    const onItemClick = vi.fn();
    renderPanel({onItemClick});
    await userEvent.click(screen.getByText('Subject 2'));
    expect(onItemClick).toHaveBeenCalledWith(items[1]);
  });

  it('shows maxItems and notes the rest', () => {
    renderPanel({maxItems: 2});
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('and 1 more')).toBeInTheDocument();
  });

  it('shows the view-all action only with onViewAll', async () => {
    const onViewAll = vi.fn();
    const {unmount} = renderPanel();
    expect(screen.queryByRole('button', {name: 'View all'})).not.toBeInTheDocument();
    unmount();
    renderPanel({onViewAll});
    await userEvent.click(screen.getByRole('button', {name: 'View all'}));
    expect(onViewAll).toHaveBeenCalledTimes(1);
  });

  it('shows the empty label without items', () => {
    renderPanel({items: []});
    expect(screen.getByText('No notifications.')).toBeInTheDocument();
  });
});
