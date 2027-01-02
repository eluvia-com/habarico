import React, {useState} from 'react';
import {Checkbox, Chip, Stack, Typography} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import {IconType} from '../../atoms/Icon';
import {Panel} from '../../molecules/Panel';
import {PanelContent} from '../../molecules/PanelContent';
import {BulkActionsBar} from './BulkActionsBar';

const MESSAGES = [
  {id: 1, subject: 'Meter readings for November'},
  {id: 2, subject: 'Lease renewal — Unit 4B'},
  {id: 3, subject: 'Boiler service scheduled'},
  {id: 4, subject: 'Annual statement is ready'},
];

const ACTIONS = [
  {label: 'Mark as read', icon: IconType.Check, onClick: () => undefined},
  {label: 'Archive', icon: 'Archive', onClick: () => undefined},
  {label: 'Delete', icon: IconType.Delete, color: 'error' as const, onClick: () => undefined},
];

const SelectionDemo = ({size}: {size: 'small' | 'medium'}) => {
  const [selected, setSelected] = useState<number[]>([]);
  const toggle = (id: number) =>
    setSelected((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  return (
    <Panel sx={{maxWidth: 560}}>
      <PanelContent>
        <BulkActionsBar
          selected={selected.length}
          total={MESSAGES.length}
          onSelectAll={(all) => setSelected(all ? MESSAGES.map((m) => m.id) : [])}
          label={`${selected.length} selected`}
          actions={ACTIONS}
          size={size}
        >
          <Stack direction={'row'} spacing={1}>
            <Chip label={'Unread'} size={'small'} />
            <Chip label={'This month'} size={'small'} variant={'outlined'} />
          </Stack>
        </BulkActionsBar>
        {MESSAGES.map((message) => (
          <Stack key={message.id} direction={'row'} alignItems={'center'} spacing={1}>
            <Checkbox
              size={'small'}
              checked={selected.includes(message.id)}
              onChange={() => toggle(message.id)}
              slotProps={{input: {'aria-label': message.subject}}}
            />
            <Typography variant={'body2'}>{message.subject}</Typography>
          </Stack>
        ))}
      </PanelContent>
    </Panel>
  );
};

const meta = {
  title: 'design/organisms/BulkActionsBar',
  component: BulkActionsBar,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A list header’s selection bar: a select-all checkbox (checked, indeterminate, or ' +
          'disabled with nothing to select), then the bar’s own content — such as the filters — ' +
          'while nothing is selected, or the selection `label` and the bulk `actions` once ' +
          'something is. The list owns the selection; the bar only shows it.',
      },
      source: {
        transform: (_code: string, {args}: {args: {size?: string}}) =>
          `<BulkActionsBar\n  selected={selected.length}\n  total={items.length}\n  onSelectAll={(all) => setSelected(all ? items.map((i) => i.id) : [])}\n  label={\`\${selected.length} selected\`}\n  actions={actions}\n  size="${args.size ?? 'medium'}"\n>\n  <Filters />\n</BulkActionsBar>`,
      },
    },
    controls: {include: ['size']},
  },
  argTypes: {size: {control: 'inline-radio', options: ['small', 'medium']}},
  args: {size: 'medium', selected: 0, total: MESSAGES.length, label: '', actions: ACTIONS},
  decorators: [padDecorator],
} satisfies Meta<typeof BulkActionsBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Select messages to swap the filters for the count and the bulk actions. */
export const Playground: Story = {
  render: (args) => <SelectionDemo size={args.size ?? 'medium'} />,
};
