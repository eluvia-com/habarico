import React from 'react';
import {Box} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {Row, padDecorator} from '../../_storyKit';
import {KpiTile} from './KpiTile';

const meta = {
  title: 'design/molecules/KpiTile',
  component: KpiTile,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A statistic tile: the indicator name as an overline, a large figure and a caption with ' +
          'the unit and the change, coloured by `tone` (`positive` green, `negative` red, ' +
          '`neutral` muted). Without `onSelect` it is a static tile; with it, a tab that selects ' +
          'what the page shows below — compose several through `KpiTileGroup`, which handles the ' +
          'tab list and the keyboard.',
      },
    },
    controls: {include: ['label', 'value', 'caption', 'tone', 'selected']},
  },
  argTypes: {
    label: {control: 'text'},
    value: {control: 'text'},
    caption: {control: 'text'},
    tone: {control: 'inline-radio', options: ['positive', 'negative', 'neutral']},
    selected: {control: 'boolean'},
  },
  args: {
    label: 'Revenue',
    value: '12.4',
    caption: '$M · +3.7%',
    tone: 'positive',
    selected: false,
  },
  decorators: [padDecorator],
} satisfies Meta<typeof KpiTile>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Interactive instance — switch `tone` and `selected` from the Controls panel. */
export const Playground: Story = {
  render: (args) => (
    <Box sx={{width: 200}}>
      <KpiTile {...args} />
    </Box>
  ),
};

/** The three tones and the selected state. */
export const States: Story = {
  render: () => (
    <Row align={'stretch'}>
      <KpiTile label={'Revenue'} value={'12.4'} caption={'$M · +3.7%'} tone={'positive'} />
      <KpiTile label={'Costs'} value={'8.1'} caption={'$M · +6.2%'} tone={'negative'} />
      <KpiTile label={'Occupancy'} value={'94%'} caption={'no change'} />
      <KpiTile label={'NOI'} value={'4.3'} caption={'$M · −1.1%'} tone={'negative'} selected />
    </Row>
  ),
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
};
