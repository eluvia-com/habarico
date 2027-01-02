import React from 'react';
import {Badge, IconButton, Tooltip} from '@mui/material';
import {Icon, IconType} from '../../../atoms/Icon';
import {NotificationsToggleProps} from './types';

/**
 * The header notifications bell: a badge with `count` that opens the notifications panel. The
 * panel and its open state are owned by the layout, mirroring the settings toggle.
 */
export const NotificationsToggle = ({
  count,
  open,
  tooltip,
  sx,
  ...rest
}: NotificationsToggleProps) => {
  const bell = (
    <IconButton
      aria-label={tooltip}
      {...rest}
      sx={[{color: open ? 'primary.main' : 'text.secondary'}, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Badge badgeContent={count} color="error">
        <Icon width={24} icon={IconType.Notifications} />
      </Badge>
    </IconButton>
  );

  return tooltip ? <Tooltip title={tooltip}>{bell}</Tooltip> : bell;
};
