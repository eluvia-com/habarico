import React, {useState} from 'react';
import {Box, Button} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {Section, Showcase, padDecorator} from '../../_storyKit';
import {IconType} from '../../atoms/Icon';
import {StatusDot} from '../../atoms/StatusDot';
import {ObjectHero} from './ObjectHero';

// Sample avatar photo — loaded from picsum.photos (needs network access), as in the other stories.
const SAMPLE_IMAGE = 'https://picsum.photos/seed/habarico/200/200';

const FULL_ARGS = {
  image: SAMPLE_IMAGE,
  category: 'Property',
  title: '62 Maple Street, Springfield',
  attributes: ['Unit 4B', 'flat', '2 bed + study', '50 m²', 'Peter Harris'],
  metrics: [
    {value: 1, label: 'Management contract'},
    {value: 3, label: 'Lease agreements', caption: '+1 this year', tone: 'positive' as const},
  ],
  statuses: [
    {label: 'Active property'},
    {label: 'Profile complete', color: 'success' as const, icon: IconType.Check},
  ],
};

const meta: Meta<typeof ObjectHero> = {
  title: 'design/organisms/ObjectHero',
  component: ObjectHero,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A detail-page header: a circular avatar (or fallback icon), an identity block ' +
          '(category chip, title and a middot-separated attribute subtitle) with compact ' +
          '`facts`, and at the trailing edge `KpiTile` metrics, `StatusDot` statuses, a headline ' +
          '`value` and `actions`. Grouped `details` expand below under a chevron toggle. The ' +
          '`band` variant sits directly on the page background; the `card` variant is a paper ' +
          'surface with a compact heading. Purely presentational; the layout wraps on narrow widths.',
      },
    },
    controls: {include: ['variant', 'title', 'category', 'image', 'icon', 'loading']},
  },
  argTypes: {
    variant: {control: 'inline-radio', options: ['band', 'card']},
    title: {control: 'text'},
    category: {control: 'text'},
    image: {control: 'text'},
    icon: {control: 'select', options: Object.values(IconType)},
    loading: {control: 'boolean'},
  },
  args: FULL_ARGS,
  decorators: [padDecorator],
};

export default meta;

type Story = StoryObj<typeof ObjectHero>;

/** Interactive instance — drive the identity props from the Controls panel. */
export const Playground: Story = {};

const CARD_DETAILS = [
  {
    title: 'Location',
    items: [
      {label: 'Street', value: '18 River Road'},
      {label: 'City', value: 'Riverside'},
      {label: 'ZIP', value: '92501'},
    ],
  },
  {
    title: 'Building',
    items: [
      {label: 'Floor area', value: '4,200 m²'},
      {label: 'Year built', value: '2009'},
      {label: 'Energy class', value: 'B'},
    ],
  },
  {
    title: 'Ownership',
    items: [
      {label: 'Owner', value: 'Riverside Holdings LLC'},
      {label: 'Share', value: '100 %'},
    ],
  },
];

const CardDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <ObjectHero
      variant={'card'}
      title={'Riverside Offices'}
      category={'In operation'}
      attributes={['Office building', 'Riverside branch']}
      facts={[
        {label: 'Manager', value: 'Emily Carter'},
        {
          label: 'Source',
          value: (
            <StatusDot color={'success'} size={'small'} label={'Up to date'} caption={'Nov 30'} />
          ),
        },
      ]}
      value={{label: 'Value', value: '$12,400,000', caption: 'Income approach · +$0.3M vs Oct'}}
      actions={
        <Button variant={'outlined'} size={'small'}>
          Revalue
        </Button>
      }
      details={CARD_DETAILS}
      detailsOpen={open}
      onDetailsOpenChange={setOpen}
    />
  );
};

/**
 * The `card` variant: a paper surface with the chip beside the title, label–value `facts`, a
 * headline `value`, `actions` and grouped `details` behind the chevron. Pass `detailsOpen` with
 * `onDetailsOpenChange` to control the details, or omit both to let the hero keep the state.
 */
export const Card: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}, controls: {include: []}},
  render: () => <CardDemo />,
};

/** No image supplied — the avatar shows the fallback icon on a neutral surface. */
export const IconFallback: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  args: {image: undefined, icon: IconType.House},
};

/**
 * `image` points at a URL that fails to load — the avatar falls back to the `icon` prop (or, when
 * `icon` is also absent, a generic broken-image icon) instead of the browser's broken-image glyph.
 */
export const BrokenImage: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  args: {image: 'https://example.invalid/missing.png', icon: IconType.House},
};

/** Broken `image` and no `icon` fallback — the generic broken-image icon is used. */
export const BrokenImageWithNoFallback: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  args: {image: 'https://example.invalid/missing.png', icon: undefined},
};

/** The trailing status indicators: one `StatusDot` size for all, with an optional glyph inside. */
export const Statuses: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Showcase>
      <Section title={'Neutral & completeness'} description={'As used on the property detail.'}>
        <ObjectHero
          image={SAMPLE_IMAGE}
          category={'Property'}
          title={'62 Maple Street, Springfield'}
          attributes={['flat', '2 bed + study', '50 m²']}
          statuses={[
            {label: 'Active property'},
            {label: 'Profile complete', color: 'success', icon: IconType.Check},
          ]}
        />
      </Section>
      <Section
        title={'Semantic tints'}
        description={'A color tints both the dot and the text; a glyph sits inside the dot.'}
      >
        <ObjectHero
          title={'Object status'}
          statuses={[
            {label: 'Neutral'},
            {label: 'Info', color: 'info'},
            {label: 'Warning', color: 'warning'},
            {label: 'Error', color: 'error', icon: IconType.Close},
          ]}
        />
      </Section>
    </Showcase>
  ),
};

/** The KPI metric tiles (`KpiTile`) — one, and several with a toned caption. */
export const Metrics: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Showcase>
      <Section title={'Single'}>
        <ObjectHero
          title={'62 Maple Street'}
          metrics={[{value: 1, label: 'Management contract'}]}
        />
      </Section>
      <Section title={'Several'}>
        <ObjectHero
          title={'62 Maple Street'}
          metrics={[
            {value: 1, label: 'Management contract'},
            {value: 3, label: 'Lease agreements', caption: '+1 this year', tone: 'positive'},
            {value: 12, label: 'Documents', caption: '2 expired', tone: 'negative'},
          ]}
        />
      </Section>
    </Showcase>
  ),
};

/** Only a title — every optional section is omitted. */
export const Minimal: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  args: {
    image: undefined,
    category: undefined,
    attributes: undefined,
    metrics: undefined,
    statuses: undefined,
    title: '62 Maple Street, Springfield',
  },
};

/** Skeleton placeholders while the record loads. */
export const Loading: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  args: {loading: true},
};

/** Narrow container — the band wraps: identity block on top, metrics and statuses below. */
export const Responsive: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Box sx={{maxWidth: 480}}>
      <ObjectHero {...FULL_ARGS} />
    </Box>
  ),
};
