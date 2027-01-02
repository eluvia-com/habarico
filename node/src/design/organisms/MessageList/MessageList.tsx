import React, {useState} from 'react';
import {Box, SxProps, TablePagination, Theme, Typography} from '@mui/material';
import type {Density} from '../../layouts/contexts/SettingsContext/types';
import type {ButtonDefinition} from '../../molecules/ButtonsStack';
import {MessageListItem} from '../MessageListItem/MessageListItem';
import type {MessageSummary} from '../MessageListItem/types';
import {DEFAULT_MESSAGE_LIST_LABELS} from './constants';
import type {MessageListLabels} from './types';

export type MessageListProps<T extends MessageSummary> = {
  items: T[];
  /** The selected ids; shown by a checkbox on each item when `onSelectionChange` is given. */
  selected?: T['id'][];
  /** Adds a selection checkbox to each item. */
  onSelectionChange?: (ids: T['id'][]) => void;
  /** A click on an item outside its checkbox and actions, or Enter / Space on it. */
  onItemClick?: (item: T) => void;
  /** An item's actions: small icon buttons that replace its time while it is hovered. */
  actions?: (item: T) => ButtonDefinition[];
  density?: Density;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  labels?: Partial<MessageListLabels>;
  /** Extra styles merged onto the list. */
  sx?: SxProps<Theme>;
};

/**
 * A list of messages as e-mail clients show it: `MessageListItem`s in the wide variant, with an
 * optional selection checkbox and hover actions per item, and a paging footer.
 */
export const MessageList = <T extends MessageSummary>({
  items,
  selected = [],
  onSelectionChange,
  onItemClick,
  actions,
  density = 'standard',
  pageSizeOptions = [25, 50, 100],
  defaultPageSize = 50,
  labels,
  sx,
}: MessageListProps<T>) => {
  const l = {...DEFAULT_MESSAGE_LIST_LABELS, ...labels};
  const [pageState, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  // A shorter list (filtered, items deleted) keeps the page within range.
  const page = Math.min(pageState, Math.max(0, Math.ceil(items.length / pageSize) - 1));
  const shown = items.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <Box sx={sx}>
      {items.length === 0 ? (
        <Typography variant="body2" sx={{color: 'text.secondary', textAlign: 'center', py: 4}}>
          {l.empty}
        </Typography>
      ) : (
        <Box component="ul" sx={{listStyle: 'none', m: 0, p: 0}}>
          {shown.map((item) => (
            <MessageListItem
              key={item.id}
              item={item}
              density={density}
              selected={selected.includes(item.id)}
              onSelectedChange={
                onSelectionChange
                  ? (checked) =>
                      onSelectionChange(
                        checked ? [...selected, item.id] : selected.filter((id) => id !== item.id)
                      )
                  : undefined
              }
              onClick={onItemClick}
              actions={actions?.(item)}
              labels={{select: l.select}}
            />
          ))}
        </Box>
      )}
      <TablePagination
        component="div"
        count={items.length}
        page={page}
        rowsPerPage={pageSize}
        rowsPerPageOptions={pageSizeOptions}
        onPageChange={(_, next) => setPage(next)}
        onRowsPerPageChange={(event) => {
          setPageSize(Number(event.target.value));
          setPage(0);
        }}
        labelRowsPerPage={l.rowsPerPage}
        labelDisplayedRows={({from, to, count}) => l.displayedRows({from, to, count})}
        sx={{borderTop: 1, borderColor: 'divider'}}
      />
    </Box>
  );
};
