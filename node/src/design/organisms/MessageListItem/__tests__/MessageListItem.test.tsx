import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MessageListItem} from '../MessageListItem';
import type {MessageSummary} from '../types';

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

describe('MessageListItem', () => {
  it('opens on a click and on Enter', async () => {
    const onOpen = vi.fn();
    render(
      <ul>
        <MessageListItem item={message(1)} onOpen={onOpen} />
      </ul>,
      {wrapper}
    );
    const item = screen.getByRole('listitem');
    await userEvent.click(item);
    item.focus();
    await userEvent.keyboard('{Enter}');
    expect(onOpen).toHaveBeenCalledTimes(2);
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({id: 1}));
  });

  it('runs an action without opening the item', async () => {
    const onOpen = vi.fn();
    const onDelete = vi.fn();
    render(
      <ul>
        <MessageListItem
          item={message(1)}
          onOpen={onOpen}
          actions={[{label: 'Delete', icon: 'Delete', onClick: onDelete}]}
        />
      </ul>,
      {wrapper}
    );
    await userEvent.click(screen.getByRole('button', {name: 'Delete', hidden: true}));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('is not focusable without onOpen', () => {
    render(
      <ul>
        <MessageListItem item={message(1)} />
      </ul>,
      {wrapper}
    );
    expect(screen.getByRole('listitem')).not.toHaveAttribute('tabindex');
  });
});
