import type {MessageSummary} from './types';

export const MESSAGES: MessageSummary[] = [
  {
    id: 1,
    sender: 'Emma Clarke',
    subject: 'Question about the Oak desk',
    preview:
      'Does the desk come assembled, or is there an assembly service I can add to the order?',
    time: '10:42',
    timeTitle: 'January 30, 10:42',
    unread: true,
  },
  {
    id: 2,
    sender: 'Order desk',
    subject: 'Order #1024 is placed',
    preview: 'Two items are waiting for shipping from the central warehouse.',
    time: '09:15',
    timeTitle: 'January 30, 09:15',
    unread: true,
  },
  {
    id: 3,
    sender: 'Liam Foster',
    subject: 'Return of order #1007',
    preview: 'The chair arrived damaged, I would like to return it and get a refund.',
    time: 'Jan 29',
    timeTitle: 'January 29, 16:03',
  },
  {
    id: 4,
    sender: 'Warehouse',
    subject: 'Stock of Linen cushions is low',
    preview: 'Only four pieces are left; the next delivery is expected in two weeks.',
    time: 'Jan 28',
    timeTitle: 'January 28, 08:00',
  },
  {
    id: 5,
    sender: 'Sophie Turner',
    subject: 'Invoice for order #1002',
    preview: 'Could you send the invoice again with our company registration number on it?',
    time: 'Jan 27',
    timeTitle: 'January 27, 13:20',
  },
];
