import type {MessageListItemLabels} from '../MessageListItem/types';

export type MessageListLabels = MessageListItemLabels & {
  /** Shown instead of the list when it has no items. */
  empty: string;
  /** Label of the page-size select. */
  rowsPerPage: string;
  /** The paging summary. */
  displayedRows: (info: {from: number; to: number; count: number}) => string;
};
