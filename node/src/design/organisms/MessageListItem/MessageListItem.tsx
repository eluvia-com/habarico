import React, {type KeyboardEvent} from 'react';
import {Box, Checkbox, SxProps, Theme, Typography} from '@mui/material';
import {alpha} from '@mui/material/styles';
import type {Density} from '../../layouts/contexts/SettingsContext/types';
import {type ButtonDefinition, ButtonsStack} from '../../molecules/ButtonsStack';
import {DEFAULT_MESSAGE_LIST_ITEM_LABELS} from './constants';
import type {MessageListItemLabels, MessageSummary} from './types';

const ITEM_PADDING_Y: Record<Density, number> = {compact: 0.5, standard: 1, comfortable: 1.5};

export type MessageListItemProps<T extends MessageSummary> = {
  item: T;
  /**
   * `wide`: sender, subject and time on the first line, the text on the second (a page list);
   * `narrow`: sender and time, then the subject, then the text (a side panel).
   */
  variant?: 'wide' | 'narrow';
  density?: Density;
  /** Whether the item is selected; shown by its checkbox when `onSelectedChange` is given. */
  selected?: boolean;
  /** Shows a selection checkbox. */
  onSelectedChange?: (selected: boolean) => void;
  /** A click on the item outside its checkbox and actions, or Enter / Space on it. */
  onClick?: (item: T) => void;
  /** Small icon buttons that replace the time while the item is hovered or focused. */
  actions?: ButtonDefinition[];
  /** Marks an unread item with an accent stripe and time besides the bold text. */
  accentUnread?: boolean;
  labels?: Partial<MessageListItemLabels>;
  /** Extra styles merged onto the item. */
  sx?: SxProps<Theme>;
};

/**
 * One message as e-mail clients show it: sender, subject, time and the start of the text. An
 * unread message is bold and, by default, carries an accent stripe. Renders an `<li>`.
 */
export const MessageListItem = <T extends MessageSummary>({
  item,
  variant = 'wide',
  density = 'standard',
  selected = false,
  onSelectedChange,
  onClick,
  actions = [],
  accentUnread = true,
  labels,
  sx,
}: MessageListItemProps<T>) => {
  const {select} = {...DEFAULT_MESSAGE_LIST_ITEM_LABELS, ...labels};
  const weight = item.unread ? 700 : 400;
  const accent = accentUnread && !!item.unread;
  const hasActions = actions.length > 0;

  const clickOnKey = (event: KeyboardEvent) => {
    if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      onClick?.(item);
    }
  };

  const sender = (
    <Typography
      variant="body2"
      noWrap
      sx={
        variant === 'wide'
          ? {width: 200, flexShrink: 0, fontWeight: weight}
          : {flexGrow: 1, minWidth: 0, fontWeight: weight}
      }
    >
      {item.sender}
    </Typography>
  );
  const subject = (
    <Typography variant="body2" noWrap sx={{flexGrow: 1, minWidth: 0, fontWeight: weight}}>
      {item.subject}
    </Typography>
  );
  const time = (
    <>
      {item.meta && (
        <Box sx={{flexShrink: 0, alignSelf: 'center', display: 'flex'}}>{item.meta}</Box>
      )}
      <Box
        sx={{
          position: 'relative',
          flexShrink: 0,
          minWidth: variant === 'wide' ? 64 : 0,
          textAlign: 'right',
        }}
      >
        <Typography
          className={hasActions ? 'message-time' : undefined}
          variant="body2"
          title={item.timeTitle}
          sx={{
            whiteSpace: 'nowrap',
            color: accent ? 'primary.main' : 'text.secondary',
            fontWeight: accent ? 600 : 400,
          }}
        >
          {item.time}
        </Typography>
        {hasActions && (
          <Box
            className="message-actions"
            onClick={(event) => event.stopPropagation()}
            sx={{position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)'}}
          >
            <ButtonsStack surface="iconButton" size="small" buttons={actions} />
          </Box>
        )}
      </Box>
    </>
  );
  const firstLine = {display: 'flex', alignItems: 'baseline', gap: 2, minWidth: 0};

  return (
    <Box
      component="li"
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick ? () => onClick(item) : undefined}
      onKeyDown={onClick ? clickOnKey : undefined}
      sx={[
        (theme) => ({
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1,
          pl: onSelectedChange ? 1 : 2,
          pr: 2,
          py: ITEM_PADDING_Y[density],
          borderTop: 1,
          borderColor: 'divider',
          '&:first-of-type': {borderTop: 0},
          cursor: onClick ? 'pointer' : undefined,
          boxShadow: accent ? `inset 3px 0 0 ${theme.palette.primary.main}` : undefined,
          backgroundColor: selected ? alpha(theme.palette.primary.main, 0.08) : undefined,
          outline: 'none',
          '&:hover, &:focus-visible': {
            backgroundColor: selected
              ? alpha(theme.palette.primary.main, 0.12)
              : theme.palette.action.hover,
          },
          // The actions take the time's place while the item is hovered or holds the focus.
          '& .message-actions': {display: 'none'},
          '&:hover .message-actions, &:focus-within .message-actions': {display: 'flex'},
          '&:hover .message-time, &:focus-within .message-time': {visibility: 'hidden'},
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {onSelectedChange && (
        <Checkbox
          size="small"
          checked={selected}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => onSelectedChange(event.target.checked)}
          slotProps={{input: {'aria-label': `${select}: ${item.subject}`}}}
          sx={{mt: -0.5}}
        />
      )}
      <Box sx={{flexGrow: 1, minWidth: 0}}>
        {variant === 'wide' ? (
          <Box sx={firstLine}>
            {sender}
            {subject}
            {time}
          </Box>
        ) : (
          <>
            <Box sx={firstLine}>
              {sender}
              {time}
            </Box>
            <Box sx={{display: 'flex', minWidth: 0}}>{subject}</Box>
          </>
        )}
        <Typography variant="body2" noWrap sx={{color: 'text.secondary'}}>
          {item.preview}
        </Typography>
      </Box>
    </Box>
  );
};
