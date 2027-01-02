import React, {useState} from 'react';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../../_storyKit';
import type {MessageSummary} from '../../../organisms/MessageListItem/types';
import {_notifications} from '../../_mock';
import {NotificationsPanel} from './NotificationsPanel';
import {NotificationsToggle} from './NotificationsToggle';

const meta = {
  title: 'design/layouts/shared/NotificationsPanel',
  component: NotificationsPanel,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The header notifications bell (`NotificationsToggle`) and its panel ' +
          '(`NotificationsPanel`), built on `InspectorPanel` like the settings panel. The panel ' +
          'lists the given `items` as `MessageListItem`s in the narrow variant, unread ones bold ' +
          'with an accent stripe, and calls `onItemClick` on a click or Enter; it stays open ' +
          'unless the handler closes it. Past `maxItems` a note counts the rest, and `onViewAll` ' +
          'adds a footer action. `DashboardLayout` mounts both through its `notifications` slot; ' +
          'an application that brings its own data renders this panel from the slot’s ' +
          '`Component`. Click the bell, then a notification to mark it read.',
      },
      source: {
        code: `<NotificationsPanel
  open={open}
  onClose={() => setOpen(false)}
  items={items}
  onItemClick={(item) => markRead(item)}
  onViewAll={() => navigate('/messages')}
  maxItems={3}
/>`,
      },
    },
    controls: {include: []},
  },
  args: {open: false, onClose: () => undefined, items: _notifications},
  decorators: [padDecorator],
} satisfies Meta<typeof NotificationsPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

const Demo = ({maxItems}: {maxItems?: number}) => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MessageSummary[]>(_notifications);
  const unread = items.filter((item) => item.unread).length;
  return (
    <>
      <NotificationsToggle
        count={unread}
        open={open}
        onClick={() => setOpen(true)}
        tooltip={'Notifications'}
      />
      <NotificationsPanel
        open={open}
        onClose={() => setOpen(false)}
        items={items}
        maxItems={maxItems}
        onItemClick={(clicked) =>
          setItems((all) => all.map((m) => (m.id === clicked.id ? {...m, unread: false} : m)))
        }
        onViewAll={() => setOpen(false)}
      />
    </>
  );
};

/** Read and unread notifications; the badge counts the unread, a click marks one read. */
export const Default: Story = {
  render: (_args) => <Demo maxItems={3} />,
};
