import {DEFAULT_MESSAGE_LIST_ITEM_LABELS} from '../MessageListItem/constants';
import type {MessageListLabels} from './types';

export const DEFAULT_MESSAGE_LIST_LABELS: MessageListLabels = {
  ...DEFAULT_MESSAGE_LIST_ITEM_LABELS,
  empty: 'No messages.',
  rowsPerPage: 'Rows per page:',
  displayedRows: ({from, to, count}) => `${from}–${to} of ${count}`,
};
