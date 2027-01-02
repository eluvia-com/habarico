import React from 'react';
import {Meta, StoryObj} from '@storybook/react-vite';
import {COLOR_TYPES, Row, Showcase, padDecorator} from '../../_storyKit';
import {IconType} from '../Icon';
import {StatusDot} from './StatusDot';

const meta = {
  title: 'design/atoms/StatusDot',
  component: StatusDot,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A semaphore: a coloured dot with an optional label and a muted caption after it. ' +
          '`color` takes a semantic palette colour or `default` for the neutral grey. A dot ' +
          'without a label is an image announced by `title`, which also shows as its tooltip — ' +
          'use it in dense tables where the column header says what the colour means.',
      },
    },
    controls: {include: ['color', 'label', 'caption', 'title', 'size']},
  },
  argTypes: {
    color: {control: 'select', options: ['default', ...COLOR_TYPES]},
    label: {control: 'text'},
    caption: {control: 'text'},
    title: {control: 'text'},
    size: {control: 'inline-radio', options: ['small', 'medium', 'large']},
  },
  args: {
    color: 'success',
    label: 'Documents complete',
    caption: '11/2026',
    title: 'green',
    size: 'medium',
  },
  decorators: [padDecorator],
} satisfies Meta<typeof StatusDot>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Interactive instance — clear `label` to see the bare dot announced by `title`. */
export const Playground: Story = {
  render: (args) => <StatusDot {...args} />,
};

/** Every colour, with a label and as a bare dot. */
export const Colors: Story = {
  render: () => (
    <Showcase>
      <Row spacing={3}>
        <StatusDot color={'default'} label={'Not started'} />
        <StatusDot color={'success'} label={'Done'} caption={'Nov 25'} />
        <StatusDot color={'warning'} label={'Awaiting documents'} />
        <StatusDot color={'error'} label={'Import failed'} />
        <StatusDot color={'info'} label={'In progress'} />
        <StatusDot color={'primary'} label={'Selected'} />
        <StatusDot color={'secondary'} label={'Archived'} />
      </Row>
      <Row spacing={2}>
        {(['default', ...COLOR_TYPES] as const).map((color) => (
          <StatusDot key={color} color={color} title={color} />
        ))}
      </Row>
    </Showcase>
  ),
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
};

/** `small` for legends and dense rows, `medium` by default, `large` where a glyph goes inside. */
export const Sizes: Story = {
  render: () => (
    <Row spacing={3}>
      <StatusDot color={'warning'} size={'small'} label={'small'} />
      <StatusDot color={'warning'} size={'medium'} label={'medium'} />
      <StatusDot color={'warning'} size={'large'} label={'large'} />
    </Row>
  ),
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
};

/** A glyph inside a `large` dot keeps the shape and size of the plain dots beside it. */
export const WithIcon: Story = {
  render: () => (
    <Row spacing={3}>
      <StatusDot color={'default'} size={'large'} label={'Active property'} />
      <StatusDot
        color={'success'}
        size={'large'}
        icon={IconType.Check}
        label={'Profile complete'}
      />
      <StatusDot
        color={'warning'}
        size={'large'}
        icon={IconType.Schedule}
        label={'Awaiting review'}
      />
      <StatusDot color={'error'} size={'large'} icon={IconType.Close} label={'Import failed'} />
    </Row>
  ),
  parameters: {controls: {include: []}, docs: {canvas: {sourceState: 'none'}}},
};
