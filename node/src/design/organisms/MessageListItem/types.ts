import type {ReactNode} from 'react';

/** One message as a message list shows it. */
export type MessageSummary = {
  id: number | string;
  sender: ReactNode;
  subject: string;
  /** The message text; the item shows its start on one line. */
  preview: string;
  /** The time as the item shows it, e.g. the time today and the date before. */
  time: string;
  /** The full date and time, shown as the time's tooltip. */
  timeTitle?: string;
  unread?: boolean;
  /** A short mark before the time, e.g. a delivery count chip. */
  meta?: ReactNode;
};

export type MessageListItemLabels = {
  /** Accessible name of the selection checkbox, before the subject. */
  select: string;
};
