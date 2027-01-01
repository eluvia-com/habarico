import React, {useState} from 'react';
import {Chip, MenuItem, Select, ToggleButton, ToggleButtonGroup, Typography} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {Section, Showcase, padDecorator} from '../../_storyKit';
import {StatusDot} from '../../atoms/StatusDot';
import {ControlBar} from './ControlBar';

type DemoArgs = {label: string; aside: boolean};

/** A comparison picker with a period toggle, wired from the Controls panel. */
const ControlBarDemo = ({label, aside}: DemoArgs) => {
  const [compare, setCompare] = useState('budget');
  const [period, setPeriod] = useState('ytd');
  return (
    <ControlBar
      label={label}
      labelFor={'compare-with'}
      aside={
        aside ? (
          <StatusDot color={'success'} label={'Data as of Nov 30, 2026'} size={'small'} />
        ) : undefined
      }
    >
      <Select
        id={'compare-with'}
        size={'small'}
        value={compare}
        onChange={(event) => setCompare(event.target.value)}
      >
        <MenuItem value={'budget'}>Budget 2026</MenuItem>
        <MenuItem value={'forecast'}>Forecast Q3</MenuItem>
        <MenuItem value={'last-year'}>Actuals 2025</MenuItem>
      </Select>
      <ToggleButtonGroup
        size={'small'}
        exclusive
        value={period}
        onChange={(_event, value) => value && setPeriod(value)}
      >
        <ToggleButton value={'month'}>Month</ToggleButton>
        <ToggleButton value={'ytd'}>YTD</ToggleButton>
        <ToggleButton value={'year'}>Year</ToggleButton>
      </ToggleButtonGroup>
    </ControlBar>
  );
};

const meta = {
  title: 'design/molecules/ControlBar',
  component: ControlBarDemo,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A control strip on the page background, without a card: a bold `label`, the controls ' +
          'passed as children and an `aside` pushed to the trailing edge for supplementary ' +
          'information. `labelFor` renders the label as a `<label>` for the control with that ' +
          'id. One look for every comparison picker, period switch or filter row above the ' +
          'content it drives; it wraps onto more lines on narrow widths.',
      },
    },
    controls: {include: ['label', 'aside']},
  },
  argTypes: {
    label: {control: 'text'},
    aside: {control: 'boolean'},
  },
  args: {label: 'Compare with', aside: true},
  decorators: [padDecorator],
} satisfies Meta<typeof ControlBarDemo>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Interactive instance — edit the label or drop the aside from the Controls panel. */
export const Playground: Story = {
  render: (args) => <ControlBarDemo {...args} />,
  parameters: {
    docs: {
      source: {
        transform: (_code: string, {args}: {args: DemoArgs}) =>
          `<ControlBar
  label="${args.label}"
  labelFor="compare-with"${
    args.aside
      ? '\n  aside={<StatusDot color="success" label="Data as of Nov 30, 2026" size="small" />}'
      : ''
  }
>
  <Select id="compare-with" size="small" value={compare} onChange={…}>…</Select>
  <ToggleButtonGroup size="small" exclusive value={period} onChange={…}>…</ToggleButtonGroup>
</ControlBar>`,
      },
    },
  },
};

/** Other contents: status chips without a label, a plain label with a trailing count. */
export const Variants: Story = {
  render: () => (
    <Showcase>
      <Section title={'Without a label'}>
        <ControlBar>
          <Chip label={'All'} color={'primary'} />
          <Chip label={'Ready to close'} variant={'outlined'} />
          <Chip label={'With errors'} variant={'outlined'} />
        </ControlBar>
      </Section>
      <Section title={'Label and trailing figure'}>
        <ControlBar
          label={'Period'}
          aside={<Typography variant={'body2'}>20 properties</Typography>}
        >
          <Chip label={'November 2026'} />
        </ControlBar>
      </Section>
    </Showcase>
  ),
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
};
