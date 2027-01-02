import type {MessageSummary} from '../../organisms/MessageListItem/types';
import {_fullName, _id} from './utils';

export const _notifications: MessageSummary[] = [
  {
    id: _id(0),
    sender: 'Order desk',
    subject: 'Order #1024 is placed',
    preview: 'Two items are waiting for shipping from the central warehouse.',
    time: '10:42',
    timeTitle: 'Today, 10:42',
    unread: true,
  },
  {
    id: _id(1),
    sender: _fullName(2),
    subject: 'Question about the Oak desk',
    preview: 'Does the desk come assembled, or is there an assembly service I can add?',
    time: '09:15',
    timeTitle: 'Today, 09:15',
    unread: true,
  },
  {
    id: _id(2),
    sender: 'Warehouse',
    subject: 'Order #1019 is shipped',
    preview: 'The parcel left the warehouse and is on its way to the customer.',
    time: 'Yesterday',
    timeTitle: 'Yesterday, 16:03',
  },
  {
    id: _id(3),
    sender: _fullName(4),
    subject: 'Return of order #1007',
    preview: 'The chair arrived damaged, I would like to return it and get a refund.',
    time: 'Mon',
    timeTitle: 'Monday, 11:30',
  },
  {
    id: _id(4),
    sender: 'Catalog',
    subject: 'Category Lighting is empty',
    preview: 'The last product of the category was archived; the category is hidden.',
    time: 'Jan 28',
    timeTitle: 'January 28, 08:00',
  },
];
