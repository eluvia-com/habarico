import React, {useState} from 'react';
import {Chip} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import {IconType} from '../../atoms/Icon';
import {Panel} from '../../molecules/Panel';
import {MESSAGES} from '../MessageListItem/_data';
import type {MessageSummary} from '../MessageListItem/types';
import {MessageList} from './MessageList';

type DemoProps = {density: 'compact' | 'standard' | 'comfortable'};

const SelectionDemo = ({density}: DemoProps) => {
  const [items, setItems] = useState(MESSAGES);
  const [selected, setSelected] = useState<MessageSummary['id'][]>([]);
  const markRead = (item: MessageSummary, unread: boolean) =>
    setItems((all) => all.map((m) => (m.id === item.id ? {...m, unread} : m)));
  const remove = (item: MessageSummary) => setItems((all) => all.filter((m) => m.id !== item.id));
  return (
    <Panel sx={{maxWidth: 880}}>
      <MessageList
        items={items}
        density={density}
        selected={selected}
        onSelectionChange={setSelected}
        onItemClick={(item) => markRead(item, false)}
        actions={(item) => [
          {
            label: item.unread ? 'Mark as read' : 'Mark as unread',
            icon: item.unread ? 'Drafts' : 'MarkEmailUnread',
            onClick: () => markRead(item, !item.unread),
          },
          {
            label: 'Delete',
            icon: IconType.Delete,
            color: 'error',
            onClick: () => remove(item),
          },
        ]}
        pageSizeOptions={[5, 10]}
        defaultPageSize={5}
      />
    </Panel>
  );
};

const meta = {
  title: 'design/organisms/MessageList',
  component: MessageList,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A list of messages as e-mail clients show it: each entry a `MessageListItem` in the ' +
          'wide variant — sender, subject and time on one line, the start of the text below. ' +
          'Unread messages are bold with an accent stripe. With `onSelectionChange` every item ' +
          'gets a checkbox; `actions` returns an item’s icon buttons, which take the place of the ' +
          'time while it is hovered or focused; `onItemClick` fires on a click or Enter. A paging footer ' +
          'follows. Click a message to mark it read, hover it for the actions.',
      },
      source: {
        transform: (_code: string, {args}: {args: DemoProps}) =>
          `<MessageList\n  items={items}\n  density="${args.density}"\n  selected={selected}\n  onSelectionChange={setSelected}\n  onItemClick={(item) => markRead(item)}\n  actions={(item) => [\n    {label: 'Mark as unread', icon: 'MarkEmailUnread', onClick: () => markUnread(item)},\n    {label: 'Delete', icon: 'Delete', color: 'error', onClick: () => remove(item)},\n  ]}\n/>`,
      },
    },
    controls: {include: ['density']},
  },
  argTypes: {
    density: {control: 'inline-radio', options: ['compact', 'standard', 'comfortable']},
  },
  args: {items: MESSAGES, density: 'standard'},
  decorators: [padDecorator],
} satisfies Meta<typeof MessageList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Select, open and act on messages; switch the density from the Controls panel. */
export const Playground: Story = {
  render: (args) => <SelectionDemo density={args.density ?? 'standard'} />,
};

/** A list without selection or actions, each message with a mark before its time. */
export const WithMeta: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Panel sx={{maxWidth: 880}}>
      <MessageList
        items={MESSAGES.map((message, index) => ({
          ...message,
          unread: false,
          meta: <Chip size={'small'} label={`${12 - index} / 12`} />,
        }))}
      />
    </Panel>
  ),
};

/** No messages: the list shows its `labels.empty`. */
export const Empty: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Panel sx={{maxWidth: 880}}>
      <MessageList items={[]} labels={{empty: 'No messages in this folder.'}} />
    </Panel>
  ),
};
