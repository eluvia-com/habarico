import {NotificationsLabels} from '../../types';

// English fallbacks; an application overrides them with translated strings.
export const DEFAULT_NOTIFICATIONS_LABELS: NotificationsLabels = {
  title: 'Notifications',
  unread: (count) => `${count} unread`,
  empty: 'No notifications.',
  more: (hidden) => `and ${hidden} more`,
  viewAll: 'View all',
  close: 'Close',
};
