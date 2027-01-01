import React, {useState} from 'react';
import {Box, Typography} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {padDecorator} from '../../_storyKit';
import {KpiTileGroup, type KpiTileItem} from './KpiTileGroup';

const ITEMS: KpiTileItem[] = [
  {key: 'revenue', label: 'Revenue', value: '12.4', caption: '$M · +3.7%', tone: 'positive'},
  {key: 'costs', label: 'Costs', value: '8.1', caption: '$M · +6.2%', tone: 'negative'},
  {key: 'noi', label: 'NOI', value: '4.3', caption: '$M · −1.1%', tone: 'negative'},
  {key: 'occupancy', label: 'Occupancy', value: '94%', caption: 'no change'},
];

/** A tab list that selects the indicator whose trend is shown below it. */
const SelectableDemo = ({minTileWidth}: {minTileWidth: number}) => {
  const [selected, setSelected] = useState('revenue');
  const item = ITEMS.find(({key}) => key === selected);
  return (
    <Box sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
      <KpiTileGroup
        items={ITEMS}
        selected={selected}
        onSelect={setSelected}
        controls={'indicator-trend'}
        ariaLabel={'Indicators'}
        minTileWidth={minTileWidth}
      />
      <Box
        id={'indicator-trend'}
        role={'tabpanel'}
        aria-labelledby={`indicator-trend-${selected}`}
        sx={{p: 2, borderRadius: 1, bgcolor: 'background.neutral'}}
      >
        <Typography variant={'body2'}>{item?.label} over the last 12 months.</Typography>
      </Box>
    </Box>
  );
};

const meta = {
  title: 'design/molecules/KpiTileGroup',
  component: KpiTileGroup,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A row of `KpiTile`s on a grid that fits as many tiles per row as `minTileWidth` allows. ' +
          'With `onSelect` it is a tab list: one tile is selected, the arrow keys (wrapping ' +
          'around), Home and End move the selection, and only the selected tile is in the tab ' +
          'order. Give `controls` the id of the panel the tiles switch; each tab gets the id ' +
          '`${controls}-${key}` for the panel to reference. Without `onSelect` it is a plain list.',
      },
    },
    controls: {include: ['minTileWidth']},
  },
  argTypes: {
    minTileWidth: {control: {type: 'range', min: 100, max: 260, step: 10}},
  },
  args: {items: ITEMS, ariaLabel: 'Indicators', minTileWidth: 150},
  decorators: [padDecorator],
} satisfies Meta<typeof KpiTileGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Click a tile or focus one and use the arrow keys; narrow the tiles with `minTileWidth`. */
export const Playground: Story = {
  render: (args) => <SelectableDemo minTileWidth={args.minTileWidth ?? 150} />,
  parameters: {
    docs: {
      source: {
        transform: (_code: string, {args}: {args: {minTileWidth?: number}}) =>
          `const [selected, setSelected] = useState('revenue');

<KpiTileGroup
  items={items}
  selected={selected}
  onSelect={setSelected}
  controls="indicator-trend"
  ariaLabel="Indicators"
  minTileWidth={${args.minTileWidth ?? 150}}
/>
<Box id="indicator-trend" role="tabpanel" aria-labelledby={\`indicator-trend-\${selected}\`}>…</Box>`,
      },
    },
  },
};

/** Without `onSelect`: static tiles in a list. */
export const Static: Story = {
  render: () => <KpiTileGroup items={ITEMS} ariaLabel={'Indicators'} />,
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
};
