import React from 'react';
import {Box, Button, Typography} from '@mui/material';
import {IconType} from '../../../atoms/Icon';
import {InspectorPanel} from '../../../organisms/InspectorPanel';
import {MessageListItem} from '../../../organisms/MessageListItem/MessageListItem';
import type {MessageSummary} from '../../../organisms/MessageListItem/types';
import {DEFAULT_NOTIFICATIONS_LABELS} from './constants';
import {NotificationsPanelProps} from './types';

/**
 * The notifications inspector, built on `InspectorPanel` like the settings panel: the
 * notifications as `MessageListItem`s in the narrow variant, unread ones marked as in a message
 * list, each clickable, a note on the ones beyond `maxItems` and an optional "view all" action.
 * Controlled via `open` / `onClose`; the bell (`NotificationsToggle`) and the open state live in
 * the layout.
 */
export const NotificationsPanel = <T extends MessageSummary>({
  open,
  onClose,
  items,
  onItemClick,
  onViewAll,
  maxItems = 10,
  labels,
}: NotificationsPanelProps<T>) => {
  const l = {...DEFAULT_NOTIFICATIONS_LABELS, ...labels};
  const totalUnread = items.filter((item) => item.unread).length;
  const hidden = items.length - maxItems;

  return (
    <InspectorPanel
      open={open}
      onClose={onClose}
      icon={IconType.Notifications}
      title={l.title}
      subtitle={totalUnread > 0 ? l.unread(totalUnread) : undefined}
      labels={{close: l.close}}
      width={420}
      footer={
        onViewAll ? (
          <Button
            fullWidth
            variant="text"
            color="inherit"
            onClick={onViewAll}
            sx={{color: 'text.secondary'}}
          >
            {l.viewAll}
          </Button>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <Typography variant="body2" sx={{color: 'text.secondary', textAlign: 'center', py: 1}}>
          {l.empty}
        </Typography>
      ) : (
        <Box>
          <Box component="ul" sx={{listStyle: 'none', m: 0, p: 0}}>
            {items.slice(0, maxItems).map((item) => (
              <MessageListItem key={item.id} item={item} variant="narrow" onClick={onItemClick} />
            ))}
          </Box>
          {hidden > 0 && (
            <Typography
              variant="body2"
              sx={{color: 'text.secondary', px: 2, pt: 1, borderTop: 1, borderColor: 'divider'}}
            >
              {l.more(hidden)}
            </Typography>
          )}
        </Box>
      )}
    </InspectorPanel>
  );
};
