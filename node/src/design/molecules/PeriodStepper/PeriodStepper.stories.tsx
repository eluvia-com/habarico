import React, {useState} from 'react';
import {MemoryRouter, Route, Routes, useParams} from 'react-router-dom';
import {Box, TextField, Typography} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {Showcase, Section as StorySection, padDecorator} from '../../_storyKit';
import {Button} from '../../atoms/Button';
import {ControlBar} from '../ControlBar';
import {NavigationHeader} from '../NavigationHeader';
import {Panel} from '../Panel';
import {PanelContent} from '../PanelContent';
import {PanelHeader} from '../PanelHeader';
import {Section} from '../Section';
import {PeriodStepper} from './PeriodStepper';

const THIS_MONTH = '2026-03';
const THIS_WEEK = '2026-03-09';

const monthName = (month: string) =>
  new Intl.DateTimeFormat('en-US', {month: 'long', year: 'numeric', timeZone: 'UTC'}).format(
    new Date(`${month}-01T00:00:00Z`)
  );

const shiftMonth = (month: string, by: number) => {
  const date = new Date(`${month}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + by);
  return date.toISOString().slice(0, 7);
};

const shiftDay = (day: string, by: number) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(0, 10);
};

const shortDate = (day: string) =>
  new Intl.DateTimeFormat('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'}).format(
    new Date(`${day}T00:00:00Z`)
  );

const weekName = (monday: string) => `${shortDate(monday)} – ${shortDate(shiftDay(monday, 6))}`;

type DemoArgs = {labelMinWidth: number; current: boolean; stopAtCurrent: boolean};

/** Month stepping held in local state, wired from the Controls panel. */
const MonthStepper = ({
  labelMinWidth = 150,
  current = true,
  stopAtCurrent = false,
}: Partial<DemoArgs>) => {
  const [month, setMonth] = useState(THIS_MONTH);
  return (
    <PeriodStepper
      label={monthName(month)}
      labelMinWidth={labelMinWidth}
      previous={{onClick: () => setMonth(shiftMonth(month, -1))}}
      next={{
        onClick: () => setMonth(shiftMonth(month, 1)),
        disabled: stopAtCurrent && month === THIS_MONTH,
      }}
      current={
        current ? {onClick: () => setMonth(THIS_MONTH), disabled: month === THIS_MONTH} : undefined
      }
      labels={{previous: 'Previous month', next: 'Next month', current: 'This month'}}
    />
  );
};

/** Week stepping by links: the route holds the week and every step is a `href`. */
const WeekRoute = () => {
  const week = useParams().week ?? THIS_WEEK;
  return (
    <PeriodStepper
      label={weekName(week)}
      labelMinWidth={140}
      previous={{href: `/weeks/${shiftDay(week, -7)}`}}
      next={{href: `/weeks/${shiftDay(week, 7)}`}}
      current={{href: `/weeks/${THIS_WEEK}`, disabled: week === THIS_WEEK}}
      labels={{previous: 'Previous week', next: 'Next week', current: 'This week'}}
    />
  );
};

const WeekStepper = () => (
  <MemoryRouter initialEntries={[`/weeks/${THIS_WEEK}`]}>
    <Routes>
      <Route path={'/weeks/:week'} element={<WeekRoute />} />
    </Routes>
  </MemoryRouter>
);

/** Half-month stepping with the period's bounds editable between the arrows. */
const HalfMonthStepper = () => {
  const [from, setFrom] = useState('2026-03-01');
  const [to, setTo] = useState('2026-03-15');
  // The halves run 1–15 and 16–end; a step lands on the neighbouring half of `from`.
  const step = (by: number) => {
    const month = from.slice(0, 7);
    const secondHalf = Number(from.slice(8, 10)) >= 16;
    const startMonth = secondHalf === by > 0 ? shiftMonth(month, by) : month;
    const startsFirstHalf = secondHalf;
    setFrom(`${startMonth}-${startsFirstHalf ? '01' : '16'}`);
    setTo(startsFirstHalf ? `${startMonth}-15` : shiftDay(`${shiftMonth(startMonth, 1)}-01`, -1));
  };
  return (
    <PeriodStepper
      label={
        <>
          <TextField
            type={'date'}
            size={'small'}
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            slotProps={{htmlInput: {'aria-label': 'From'}}}
          />
          <Typography variant={'body2'}>–</Typography>
          <TextField
            type={'date'}
            size={'small'}
            value={to}
            onChange={(event) => setTo(event.target.value)}
            slotProps={{htmlInput: {'aria-label': 'To'}}}
          />
        </>
      }
      previous={{onClick: () => step(-1)}}
      next={{onClick: () => step(1)}}
    />
  );
};

const Body = ({children}: {children: React.ReactNode}) => (
  <Typography variant={'body2'} color={'text.secondary'} sx={{pt: 2}}>
    {children}
  </Typography>
);

const NavigationHeaderWithStepper = () => (
  <Section>
    <NavigationHeader
      actions={
        <Button size={'small'} variant={'contained'}>
          New order
        </Button>
      }
    >
      <MonthStepper />
    </NavigationHeader>
    <Body>The orders of the month in view.</Body>
  </Section>
);

const meta = {
  title: 'design/molecules/PeriodStepper',
  component: MonthStepper,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Steps through periods: a `previous` arrow, the `label` of the period, a `next` arrow ' +
          'and an optional `current` button back to the current period. Each step is an ' +
          '`onClick` or a `href` opened through the router, and `disabled` at the edge of the ' +
          'range or, for `current`, when the current period is already in view. A string label ' +
          'renders as a centred caption, any other node (date fields, a select) as it is; ' +
          '`labelMinWidth` keeps the arrows in place as the caption changes. The component knows ' +
          'nothing of months or weeks: the caller shifts the period and formats its label. ' +
          '`labels` names the arrows and the current button. It goes into a `PanelHeader` as its ' +
          '`label`, into a `NavigationHeader` as its `children` and into a ' +
          '`ControlBar` as a control.',
      },
    },
    controls: {include: ['labelMinWidth', 'current', 'stopAtCurrent']},
  },
  argTypes: {
    labelMinWidth: {control: {type: 'range', min: 0, max: 240, step: 10}},
    current: {control: 'boolean', description: 'Show the button back to the current period.'},
    stopAtCurrent: {control: 'boolean', description: 'Disable `next` on the current period.'},
  },
  args: {labelMinWidth: 150, current: true, stopAtCurrent: false},
  decorators: [padDecorator],
} satisfies Meta<typeof MonthStepper>;

export default meta;

type Story = StoryObj<typeof meta>;

const buildPlaygroundSource = ({labelMinWidth, current, stopAtCurrent}: DemoArgs) =>
  `<PeriodStepper
  label={monthName(month)}
  labelMinWidth={${labelMinWidth}}
  previous={{onClick: () => setMonth(shiftMonth(month, -1))}}
  next={{onClick: () => setMonth(shiftMonth(month, 1))${
    stopAtCurrent ? ', disabled: month === thisMonth' : ''
  }}}${
    current
      ? `
  current={{onClick: () => setMonth(thisMonth), disabled: month === thisMonth}}`
      : ''
  }
  labels={{previous: 'Previous month', next: 'Next month', current: 'This month'}}
/>`;

/** Month stepping — change the label width, the current button and the edge from Controls. */
export const Playground: Story = {
  render: (args) => <MonthStepper {...args} />,
  parameters: {
    docs: {
      source: {
        transform: (_code: string, {args}: {args: DemoArgs}) => buildPlaygroundSource(args),
      },
    },
  },
};

/** Months by clicks, weeks by links, and date fields between the arrows. */
export const Variants: Story = {
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Showcase>
      <StorySection title={'Month'} description={'Steps by onClick; "This month" goes back.'}>
        <MonthStepper />
      </StorySection>
      <StorySection
        title={'Week with links'}
        description={'Every step is a href; the route holds the week in view.'}
      >
        <WeekStepper />
      </StorySection>
      <StorySection
        title={'Custom content'}
        description={'Half-months with the bounds editable between the arrows.'}
      >
        <HalfMonthStepper />
      </StorySection>
    </Showcase>
  ),
};

/** The stepper composed into a panel header, a navigation header and a control bar. */
export const Placements: Story = {
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Showcase>
      <StorySection title={'In a PanelHeader, as its label'}>
        <Box sx={{maxWidth: 640}}>
          <Panel>
            <PanelHeader label={<MonthStepper />} />
            <PanelContent>
              <Body>The calendar of the month in view.</Body>
            </PanelContent>
          </Panel>
        </Box>
      </StorySection>
      <StorySection title={'In a NavigationHeader, as its children'}>
        <Box sx={{maxWidth: 640}}>
          <NavigationHeaderWithStepper />
        </Box>
      </StorySection>
      <StorySection title={'In a ControlBar, as a control'}>
        <ControlBar label={'Period'} aside={'Updated today'}>
          <WeekStepper />
        </ControlBar>
      </StorySection>
    </Showcase>
  ),
};
