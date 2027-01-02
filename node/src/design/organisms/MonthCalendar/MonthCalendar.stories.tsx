import React, {useState} from 'react';
import {MemoryRouter} from 'react-router-dom';
import {Button, IconButton, Stack, Tooltip, Typography} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import {Icon, IconType} from '../../atoms/Icon';
import {Panel} from '../../molecules/Panel';
import {PanelContent} from '../../molecules/PanelContent';
import {PanelHeader} from '../../molecules/PanelHeader';
import {MonthCalendar, type MonthCalendarItem} from './MonthCalendar';

const ITEMS: MonthCalendarItem[] = [
  {
    key: 'standup-2',
    title: 'Stand-up',
    dateFrom: '2026-03-02',
    dateTo: '2026-03-02',
    time: '09:00',
  },
  {
    key: 'standup-9',
    title: 'Stand-up',
    dateFrom: '2026-03-09',
    dateTo: '2026-03-09',
    time: '09:00',
  },
  {
    key: 'fair',
    title: 'Trade fair',
    dateFrom: '2026-03-10',
    dateTo: '2026-03-12',
    color: 'info',
    href: '/events/fair',
  },
  {
    key: 'supplier',
    title: 'Supplier call',
    dateFrom: '2026-03-10',
    dateTo: '2026-03-10',
    time: '14:30',
    color: 'secondary',
  },
  {
    key: 'delivery',
    title: 'Delivery of order 1042',
    dateFrom: '2026-03-10',
    dateTo: '2026-03-10',
    color: 'success',
  },
  {
    key: 'stock',
    title: 'Stock count',
    dateFrom: '2026-03-10',
    dateTo: '2026-03-10',
    color: 'warning',
  },
  {key: 'sale', title: 'Spring sale', dateFrom: '2026-03-20', dateTo: '2026-03-29', color: 'error'},
  {
    key: 'launch',
    title: 'Product launch',
    dateFrom: '2026-03-25',
    dateTo: '2026-03-25',
    time: '10:00',
    color: '#5e35b1',
    textColor: '#fff',
  },
];

const monthName = (month: string) =>
  new Intl.DateTimeFormat('en-US', {month: 'long', year: 'numeric', timeZone: 'UTC'}).format(
    new Date(`${month}-01T00:00:00Z`)
  );

const shiftMonth = (month: string, by: number) => {
  const date = new Date(`${month}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + by);
  return date.toISOString().slice(0, 7);
};

const TODAY = '2026-03-11';
const THIS_MONTH = TODAY.slice(0, 7);

type MonthStepProps = {title: string; icon: IconType; onClick: () => void};

const MonthStep = ({title, icon, onClick}: MonthStepProps) => (
  <Tooltip title={title}>
    <IconButton size={'small'} aria-label={title} onClick={onClick} sx={{width: 32, height: 32}}>
      <Icon icon={icon} width={18} />
    </IconButton>
  </Tooltip>
);

const SchedulingDemo = () => {
  const [month, setMonth] = useState(THIS_MONTH);
  const [items, setItems] = useState(ITEMS);
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <Panel>
      <PanelHeader
        label={
          <Stack direction={'row'} spacing={0.5} sx={{alignItems: 'center'}}>
            <MonthStep
              title={'Previous month'}
              icon={IconType.ChevronLeft}
              onClick={() => setMonth(shiftMonth(month, -1))}
            />
            <Typography
              variant={'subtitle1'}
              component={'p'}
              sx={{minWidth: 150, textAlign: 'center'}}
            >
              {monthName(month)}
            </Typography>
            <MonthStep
              title={'Next month'}
              icon={IconType.ChevronRight}
              onClick={() => setMonth(shiftMonth(month, 1))}
            />
            <Button
              size={'small'}
              variant={'outlined'}
              disabled={month === THIS_MONTH}
              startIcon={<Icon icon={IconType.CalendarMonth} width={18} />}
              onClick={() => setMonth(THIS_MONTH)}
            >
              This month
            </Button>
          </Stack>
        }
      />
      <PanelContent paddingSize={'none'}>
        <MonthCalendar
          month={month}
          items={items}
          today={TODAY}
          locale={'en-US'}
          labels={{dayClick: 'New event'}}
          onDayClick={(date) =>
            setItems((current) => [
              ...current,
              {key: `new-${current.length}`, title: 'New event', dateFrom: date, dateTo: date},
            ])
          }
          onItemClick={(item) => setOpened(item.title)}
        />
      </PanelContent>
      <Typography variant={'body2'} sx={{p: 2, color: 'text.secondary'}}>
        {opened ? `Opened: ${opened}` : 'Click a day to add an event, or an event to open it.'}
      </Typography>
    </Panel>
  );
};

const meta = {
  title: 'design/organisms/MonthCalendar',
  component: MonthCalendar,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          "A calendar's month view: the whole weeks covering `month` (or the given `dates`), " +
          'weekday headings in the `locale`, today marked, weekends shaded and dates outside the ' +
          'month muted. Each of the `items` shows on every day from `dateFrom` to `dateTo`, in a ' +
          'palette colour in the soft look or any CSS colour; an item with `href` is a link. A ' +
          'day\'s entries past `maxItems` fold into a "+N" popover. `onDayClick` makes a day\'s ' +
          'date a button and its free space clickable, e.g. to create an entry, and ' +
          '`onItemClick` reports a click on an entry. `labels` localises the texts.',
      },
    },
    controls: {include: ['maxItems', 'weekStartsOn', 'locale']},
  },
  argTypes: {
    maxItems: {control: {type: 'range', min: 1, max: 5, step: 1}},
    weekStartsOn: {control: 'inline-radio', options: [1, 0]},
    locale: {control: 'select', options: ['en-US', 'de-DE', 'cs-CZ']},
  },
  args: {
    month: '2026-03',
    items: ITEMS,
    today: '2026-03-11',
    maxItems: 3,
    weekStartsOn: 1,
    locale: 'en-US',
  },
  decorators: [
    padDecorator,
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof MonthCalendar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** March with a multi-day fair, a sale week, timed entries and a day folding into "+N". */
export const Playground: Story = {
  render: (args) => (
    <Panel>
      <PanelContent paddingSize={'none'}>
        <MonthCalendar {...args} />
      </PanelContent>
    </Panel>
  ),
};

/**
 * Month navigation in the panel header (previous and next month, back to this month), a click on
 * a day adding an event and a click on an event reported.
 */
export const Scheduling: Story = {
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
  render: () => <SchedulingDemo />,
};
