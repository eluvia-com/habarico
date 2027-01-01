import React from 'react';
import {Box} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import {type ProgressSegment, SegmentedProgress} from './SegmentedProgress';

type DemoArgs = {ready: number; pending: number; failed: number; legend: 'top' | 'none'};

const toSegments = ({ready, pending, failed}: DemoArgs): ProgressSegment[] => [
  {key: 'ready', value: ready, color: 'success', label: 'ready'},
  {key: 'pending', value: pending, color: 'warning', label: 'awaiting documents'},
  {key: 'failed', value: failed, color: 'error', label: 'failed'},
];

/** The bar wired from three counts in the Controls panel. */
const SegmentedProgressDemo = (args: DemoArgs) => {
  const total = args.ready + args.pending + args.failed;
  return (
    <Box sx={{width: 480}}>
      <SegmentedProgress
        segments={toSegments(args)}
        ariaLabel={`${args.ready} of ${total} ready`}
        legend={args.legend}
      />
    </Box>
  );
};

const meta = {
  title: 'design/molecules/SegmentedProgress',
  component: SegmentedProgressDemo,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A stacked progress bar: how a whole splits into states, e.g. the readiness of a ' +
          'portfolio. Each segment takes the share of its `value` in the sum and the colour of ' +
          'its `StatusDot` in the legend above; a segment with zero is left out of the bar but ' +
          'stays in the legend. The bar is an image named by `ariaLabel` — give it the summary a ' +
          'sighted reader takes from it. `legend="none"` drops the legend when the page shows the ' +
          'counts elsewhere.',
      },
    },
    controls: {include: ['ready', 'pending', 'failed', 'legend']},
  },
  argTypes: {
    ready: {control: {type: 'number', min: 0}},
    pending: {control: {type: 'number', min: 0}},
    failed: {control: {type: 'number', min: 0}},
    legend: {control: 'inline-radio', options: ['top', 'none']},
  },
  args: {ready: 14, pending: 5, failed: 1, legend: 'top'},
  decorators: [padDecorator],
} satisfies Meta<typeof SegmentedProgressDemo>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Interactive instance — change the counts from the Controls panel. */
export const Playground: Story = {
  render: (args) => <SegmentedProgressDemo {...args} />,
  parameters: {
    docs: {
      source: {
        transform: (_code: string, {args}: {args: DemoArgs}) =>
          `<SegmentedProgress
  segments={[
    {key: 'ready', value: ${args.ready}, color: 'success', label: 'ready'},
    {key: 'pending', value: ${args.pending}, color: 'warning', label: 'awaiting documents'},
    {key: 'failed', value: ${args.failed}, color: 'error', label: 'failed'},
  ]}
  ariaLabel="${args.ready} of ${args.ready + args.pending + args.failed} ready"${
    args.legend === 'none' ? '\n  legend="none"' : ''
  }
/>`,
      },
    },
  },
};
