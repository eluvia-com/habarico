import React from 'react';
import {Stack} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import {Panel} from '../../molecules/Panel';
import {PanelContent} from '../../molecules/PanelContent';
import {PanelHeader} from '../../molecules/PanelHeader';
import {
  type TimeSeries,
  type TimeSeriesAnnotation,
  TimeSeriesChart,
  type TimeSeriesLegendItem,
} from './TimeSeriesChart';

const X = Array.from({length: 12}, (_, month) => new Date(2026, month, 1));
const OPEN_MONTH = 9;

const ACTUAL = [42, 44, 43, 47, 51, 50, 54, 57, 56, 60, null, null];
const FORECAST = [null, null, null, null, null, null, null, null, null, 60, 63, 66];
const LAST_YEAR = [38, 40, 41, 41, 44, 46, 45, 48, 50, 51, 53, 55];

const SERIES: TimeSeries[] = [
  {id: 'actual', label: 'Revenue', data: ACTUAL},
  {id: 'forecast', label: 'Forecast', data: FORECAST, variant: 'dashed', showMarks: false},
  {id: 'last-year', label: 'Last year', data: LAST_YEAR, color: 'grey', variant: 'dashed'},
];

const ANNOTATIONS: TimeSeriesAnnotation[] = [
  {x: X[3], y: 47, shape: 'diamond', label: 'Price change'},
  {x: X[7], y: 57, shape: 'diamond', label: 'New catalogue'},
  {x: X[8], y: 50, shape: 'ring', label: 'Budget'},
];

const LEGEND: TimeSeriesLegendItem[] = [
  {label: 'Revenue', shape: 'line'},
  {label: 'Forecast', shape: 'dashed'},
  {label: 'Last year', shape: 'dashed', color: 'grey'},
  {label: 'Event', shape: 'diamond', color: 'event'},
  {label: 'Budget snapshot', shape: 'ring'},
];

const thousands = (value: number | null) => (value === null ? '' : `$${value}k`);

const meta = {
  title: 'design/organisms/TimeSeriesChart',
  component: TimeSeriesChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A line chart over a time axis, built on the MUI X `LineChart`, for statistics ' +
          'panels. Each of the `series` is solid or `dashed` (a compared or planned series) in a ' +
          'palette colour or `grey`; `null` leaves a gap. `annotations` draw event diamonds, which ' +
          'replace the point mark beneath them, and rings around compared values; `current` draws ' +
          'a labelled marker of the open period and `legend` a key above the plot. Values and ' +
          'dates use the `locale` formats unless `valueFormatter` and `xFormatter` are given; ' +
          '`yDomain` fixes the scale, e.g. to compare several charts by eye.',
      },
    },
    controls: {include: ['curve', 'height', 'locale']},
  },
  argTypes: {
    curve: {control: 'inline-radio', options: ['linear', 'step']},
    height: {control: {type: 'range', min: 160, max: 420, step: 20}},
    locale: {control: 'select', options: ['en-US', 'de-DE', 'cs-CZ']},
  },
  args: {
    x: X,
    series: SERIES,
    annotations: ANNOTATIONS,
    current: {x: X[OPEN_MONTH], label: 'October'},
    legend: LEGEND,
    ariaLabel: 'Revenue over 2026 against last year',
    curve: 'linear',
    height: 260,
    locale: 'en-US',
  },
  decorators: [padDecorator],
} satisfies Meta<typeof TimeSeriesChart>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A year of revenue with its forecast, last year's line, events and the open month. */
export const Playground: Story = {
  render: (args) => (
    <Panel>
      <PanelHeader label={'Revenue'} />
      <PanelContent>
        <TimeSeriesChart {...args} />
      </PanelContent>
    </Panel>
  ),
};

const STREAMS = [
  {id: 'online', label: 'Online', data: [12, 14, 15, 17, 18, 21], color: 'primary' as const},
  {id: 'retail', label: 'Retail', data: [30, 29, 31, 30, 28, 27], color: 'info' as const},
];

/** Two charts on one `yDomain`, so the smaller stream reads as smaller, with a step `curve`. */
export const SharedScale: Story = {
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Stack direction={{xs: 'column', md: 'row'}} spacing={2}>
      {STREAMS.map((stream) => (
        <Panel key={stream.id} sx={{flex: 1}}>
          <PanelHeader label={stream.label} />
          <PanelContent>
            <TimeSeriesChart
              x={X.slice(0, 6)}
              series={[stream]}
              yDomain={{min: 0, max: 40}}
              curve={'step'}
              height={200}
              valueFormatter={thousands}
              locale={'en-US'}
              ariaLabel={`${stream.label} revenue`}
            />
          </PanelContent>
        </Panel>
      ))}
    </Stack>
  ),
};
