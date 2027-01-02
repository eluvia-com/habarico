import React, {type MouseEvent, useMemo, useState} from 'react';
import {COLOR_TYPES, type ColorType} from '@design/theme/core';
import {varAlpha} from '@design/theme/utils';
import {Box, ButtonBase, Popover, Stack, type SxProps, type Theme, Typography} from '@mui/material';
import {RouterLink} from '../../atoms/RouterLink';
import {type WeekStart, isWeekend, localToday, monthDates, parseDay} from './utils';

/** An entry of the month: shown on every date from `dateFrom` to `dateTo` (`YYYY-MM-DD`). */
export type MonthCalendarItem = {
  key: string;
  title: string;
  dateFrom: string;
  dateTo: string;
  /** Start time shown before the title; none for a whole-day entry. */
  time?: string | null;
  /** A palette colour in the soft look, or any CSS colour with `textColor`; defaults to `primary`. */
  color?: ColorType | string;
  /** Text colour over a CSS `color`. */
  textColor?: string;
  /** Link the entry opens. */
  href?: string | null;
};

/** Text of the calendar's own controls. */
export type MonthCalendarLabels = {
  /** The fold of a day's surplus entries, given their count. */
  more: (count: number) => string;
  /** What a day's click target does, before the day's name. */
  dayClick: string;
};

const DEFAULT_LABELS: MonthCalendarLabels = {
  more: (count) => `+${count} more`,
  dayClick: 'New item',
};

export type MonthCalendarProps = {
  /** The month in view (`YYYY-MM`); dates outside it are muted. */
  month: string;
  items: MonthCalendarItem[];
  /** Every date shown, in whole weeks; the weeks covering `month` when omitted. */
  dates?: string[];
  /** First day of a week; Monday by default. */
  weekStartsOn?: WeekStart;
  /** The date marked as today (`YYYY-MM-DD`); the local date when omitted. */
  today?: string;
  /** Locale of the weekday headings and day names; the browser's when omitted. */
  locale?: string;
  /** Entries listed in a day before the rest folds into "+N". */
  maxItems?: number;
  /** Click on a day's free space or date, e.g. to create an entry on that date. */
  onDayClick?: (date: string) => void;
  /** Click on an entry; an entry with `href` navigates as well. */
  onItemClick?: (item: MonthCalendarItem) => void;
  /** A day's name, for its click target and the heading of its "+N" list. */
  dayLabel?: (date: string) => string;
  /** Height of a day cell in px. */
  minDayHeight?: number;
  labels?: Partial<MonthCalendarLabels>;
};

const isColorType = (color: string): color is ColorType =>
  (COLOR_TYPES as readonly string[]).includes(color);

const entrySx =
  (item: MonthCalendarItem, interactive: boolean): SxProps<Theme> =>
  (theme) => {
    const color = item.color ?? 'primary';
    const palette = isColorType(color)
      ? {
          backgroundColor: varAlpha(theme.palette[color].mainChannel, 0.16),
          color: theme.palette[color].dark,
          ...theme.applyStyles('dark', {color: theme.palette[color].light}),
        }
      : {backgroundColor: color, color: item.textColor ?? theme.palette.text.primary};
    return {
      display: 'block',
      width: '100%',
      px: 0.75,
      py: 0.25,
      borderRadius: `${theme.radius.sm}px`,
      ...palette,
      typography: 'caption',
      fontWeight: 600,
      lineHeight: 1.5,
      textAlign: 'left',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      textDecoration: 'none',
      ...(interactive && {'&:hover': {filter: 'brightness(0.93)'}}),
    };
  };

type EntryProps = {item: MonthCalendarItem; onClick?: (item: MonthCalendarItem) => void};

const Entry = ({item, onClick}: EntryProps) => {
  const title = item.time ? `${item.time} ${item.title}` : item.title;
  const content = (
    <>
      {item.time && (
        <Box component={'span'} sx={{fontWeight: 400, mr: 0.5}}>
          {item.time}
        </Box>
      )}
      {item.title}
    </>
  );
  const handleClick = (event: MouseEvent) => {
    event.stopPropagation();
    onClick?.(item);
  };
  if (item.href) {
    return (
      <Box
        component={RouterLink}
        href={item.href}
        title={title}
        onClick={handleClick}
        sx={entrySx(item, true)}
      >
        {content}
      </Box>
    );
  }
  if (onClick) {
    return (
      <ButtonBase title={title} onClick={handleClick} sx={entrySx(item, true)}>
        {content}
      </ButtonBase>
    );
  }
  return (
    <Box title={title} onClick={(event) => event.stopPropagation()} sx={entrySx(item, false)}>
      {content}
    </Box>
  );
};

const dateColor = (isToday: boolean, inMonth: boolean) => {
  if (isToday) return 'primary.contrastText';
  return inMonth ? 'text.primary' : 'text.disabled';
};

const MORE_SX: SxProps<Theme> = {
  justifyContent: 'flex-start',
  px: 0.75,
  typography: 'caption',
  fontWeight: 600,
  color: 'text.secondary',
  borderRadius: 0.5,
  '&:hover': {color: 'text.primary'},
};

type DayProps = {
  date: string;
  items: MonthCalendarItem[];
  inMonth: boolean;
  isToday: boolean;
  maxItems: number;
  minHeight: number;
  dayName: string;
  dayClickLabel: string;
  moreLabel: MonthCalendarLabels['more'];
  onDayClick?: (date: string) => void;
  onItemClick?: (item: MonthCalendarItem) => void;
  onMore: (anchor: HTMLElement) => void;
};

const Day = ({
  date,
  items,
  inMonth,
  isToday,
  maxItems,
  minHeight,
  dayName,
  dayClickLabel,
  moreLabel,
  onDayClick,
  onItemClick,
  onMore,
}: DayProps) => {
  const shown = items.length > maxItems ? items.slice(0, maxItems - 1) : items;
  const dateSx: SxProps<Theme> = {
    width: 26,
    height: 26,
    mb: 0.5,
    ml: 'auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    typography: 'body2',
    fontWeight: isToday ? 700 : 400,
    color: dateColor(isToday, inMonth),
    bgcolor: isToday ? 'primary.main' : 'transparent',
  };
  const ariaCurrent = isToday ? ('date' as const) : undefined;
  return (
    <Box
      data-date={date}
      onClick={onDayClick ? () => onDayClick(date) : undefined}
      sx={{
        minHeight,
        minWidth: 0,
        p: 0.75,
        borderRight: 1,
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: isWeekend(date) ? 'background.neutral' : 'background.paper',
        ...(onDayClick && {cursor: 'pointer', '&:hover': {bgcolor: 'action.hover'}}),
      }}
    >
      {onDayClick ? (
        <ButtonBase
          aria-label={`${dayClickLabel}: ${dayName}`}
          aria-current={ariaCurrent}
          onClick={(event) => {
            event.stopPropagation();
            onDayClick(date);
          }}
          sx={dateSx}
        >
          {Number(date.slice(8))}
        </ButtonBase>
      ) : (
        <Box aria-current={ariaCurrent} sx={dateSx}>
          {Number(date.slice(8))}
        </Box>
      )}
      <Stack spacing={0.5}>
        {shown.map((item) => (
          <Entry key={item.key} item={item} onClick={onItemClick} />
        ))}
        {shown.length < items.length && (
          <ButtonBase
            aria-haspopup={'dialog'}
            onClick={(event) => {
              event.stopPropagation();
              onMore(event.currentTarget);
            }}
            sx={MORE_SX}
          >
            {moreLabel(items.length - shown.length)}
          </ButtonBase>
        )}
      </Stack>
    </Box>
  );
};

const GRID_SX = {display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))'} as const;

/**
 * A month as a grid of weeks with each day's entries, as a calendar's month view: today marked,
 * weekends shaded, dates outside the month muted and a day's surplus entries in a "+N" popover.
 */
export const MonthCalendar = ({
  month,
  items,
  dates: datesProp,
  weekStartsOn = 1,
  today: todayProp,
  locale,
  maxItems = 3,
  onDayClick,
  onItemClick,
  dayLabel: dayLabelProp,
  minDayHeight = 112,
  labels,
}: MonthCalendarProps) => {
  const {more: moreLabel, dayClick} = {...DEFAULT_LABELS, ...labels};
  const [more, setMore] = useState<{anchor: HTMLElement; date: string} | null>(null);
  const dates = useMemo(
    () => datesProp ?? monthDates(month, weekStartsOn),
    [datesProp, month, weekStartsOn]
  );
  const today = todayProp ?? localToday();
  const weekdays = useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, {weekday: 'short', timeZone: 'UTC'});
    return dates.slice(0, 7).map((date) => format.format(parseDay(date)));
  }, [dates, locale]);
  const dayLabel = useMemo(() => {
    if (dayLabelProp) return dayLabelProp;
    const format = new Intl.DateTimeFormat(locale, {dateStyle: 'full', timeZone: 'UTC'});
    return (date: string) => format.format(parseDay(date));
  }, [dayLabelProp, locale]);
  const itemsOf = (date: string) =>
    items.filter((item) => item.dateFrom <= date && item.dateTo >= date);

  return (
    <Box>
      <Box sx={GRID_SX}>
        {weekdays.map((name, index) => (
          <Typography
            key={index}
            variant={'subtitle2'}
            sx={{color: 'text.secondary', p: 1, textAlign: 'center'}}
          >
            {name}
          </Typography>
        ))}
      </Box>
      <Box sx={{...GRID_SX, borderTop: 1, borderLeft: 1, borderColor: 'divider'}}>
        {dates.map((date) => (
          <Day
            key={date}
            date={date}
            items={itemsOf(date)}
            inMonth={date.startsWith(month)}
            isToday={date === today}
            maxItems={maxItems}
            minHeight={minDayHeight}
            dayName={dayLabel(date)}
            dayClickLabel={dayClick}
            moreLabel={moreLabel}
            onDayClick={onDayClick}
            onItemClick={onItemClick}
            onMore={(anchor) => setMore({anchor, date})}
          />
        ))}
      </Box>
      <Popover
        open={more !== null}
        anchorEl={more?.anchor}
        onClose={() => setMore(null)}
        anchorOrigin={{vertical: 'bottom', horizontal: 'left'}}
        slotProps={{
          paper: {
            sx: {p: 1.5, width: 260},
            role: 'dialog',
            'aria-label': more ? dayLabel(more.date) : undefined,
          },
        }}
      >
        {more && (
          <Stack spacing={0.5}>
            <Typography variant={'subtitle2'} sx={{mb: 0.5}}>
              {dayLabel(more.date)}
            </Typography>
            {itemsOf(more.date).map((item) => (
              <Entry key={item.key} item={item} onClick={onItemClick} />
            ))}
          </Stack>
        )}
      </Popover>
    </Box>
  );
};
