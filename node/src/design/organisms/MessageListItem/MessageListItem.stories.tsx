import React from 'react';
import {Box} from '@mui/material';
import {Meta, StoryObj} from '@storybook/react-vite';
import {Row, Showcase, padDecorator} from '../../_storyKit';
import {Panel} from '../../molecules/Panel';
import {MessageListItem} from './MessageListItem';
import {MESSAGES} from './_data';

const meta = {
  title: 'design/organisms/MessageListItem',
  component: MessageListItem,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'One message of a `MessageList`, also the entry of the notifications panel. The `wide` ' +
          'variant puts sender, subject and time on one line for a page; the `narrow` one stacks ' +
          'sender and time, the subject and the text for a side panel. An unread message is bold ' +
          'and, unless `accentUnread` is off, carries an accent stripe and a primary time. It ' +
          'renders an `<li>`, so place it in a `<ul>`.',
      },
    },
    controls: {include: ['variant', 'accentUnread']},
  },
  argTypes: {
    variant: {control: 'inline-radio', options: ['wide', 'narrow']},
    accentUnread: {control: 'boolean'},
  },
  args: {item: MESSAGES[0], variant: 'wide', accentUnread: true},
  decorators: [padDecorator],
} satisfies Meta<typeof MessageListItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An unread message; switch the variant and the unread accent from the Controls panel. */
export const Playground: Story = {
  render: (args) => (
    <Box component={'ul'} sx={{listStyle: 'none', m: 0, p: 0, maxWidth: 880}}>
      <MessageListItem {...args} />
    </Box>
  ),
};

/** Both variants, read and unread, side by side. */
export const Variants: Story = {
  parameters: {docs: {canvas: {sourceState: 'none'}}},
  render: () => (
    <Showcase>
      <Row align={'flex-start'}>
        <Panel sx={{width: 720}}>
          <Box component={'ul'} sx={{listStyle: 'none', m: 0, p: 0}}>
            {MESSAGES.slice(0, 3).map((message) => (
              <MessageListItem key={message.id} item={message} variant={'wide'} />
            ))}
          </Box>
        </Panel>
        <Panel sx={{width: 360}}>
          <Box component={'ul'} sx={{listStyle: 'none', m: 0, p: 0}}>
            {MESSAGES.slice(0, 3).map((message) => (
              <MessageListItem key={message.id} item={message} variant={'narrow'} />
            ))}
          </Box>
        </Panel>
      </Row>
    </Showcase>
  ),
};
