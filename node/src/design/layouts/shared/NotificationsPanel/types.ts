import {IconButtonProps} from '@mui/material';
import type {MessageSummary} from '../../../organisms/MessageListItem/types';
import {NotificationsLabels} from '../../types';

export type NotificationsToggleProps = IconButtonProps & {
  /** The badge count; none shows while it is 0. */
  count: number;
  /** Tooltip shown on the bell. */
  tooltip?: string;
  /** Whether the associated panel is open (highlights the bell). */
  open?: boolean;
};

export type NotificationsPanelProps<T extends MessageSummary> = {
  /** Whether the panel (and its backdrop) is visible. */
  open: boolean;
  /** Called on the backdrop, the close button and the Escape key. */
  onClose: () => void;
  /** The notifications, newest first; the panel shows the first `maxItems`. */
  items: T[];
  /** A click on a notification; the panel stays open unless the handler closes it. */
  onItemClick?: (item: T) => void;
  /** Invoked by the footer "view all" action, shown only with it. */
  onViewAll?: () => void;
  /** How many notifications the panel shows. */
  maxItems?: number;
  /** Label overrides; English fallbacks are used for anything omitted. */
  labels?: Partial<NotificationsLabels>;
};
