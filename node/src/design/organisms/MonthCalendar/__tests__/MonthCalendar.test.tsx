import React from 'react';
import {MemoryRouter} from 'react-router-dom';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MonthCalendar, type MonthCalendarItem} from '../MonthCalendar';
import {monthDates} from '../utils';

const theme = createLightTheme();
const wrapper = ({children}: {children: React.ReactNode}) => (
  <MemoryRouter>
    <ThemeProvider theme={theme}>{children}</ThemeProvider>
  </MemoryRouter>
);

const ITEMS: MonthCalendarItem[] = [
  {key: 'a', title: 'Team meeting', dateFrom: '2026-03-10', dateTo: '2026-03-10', time: '09:00'},
  {key: 'b', title: 'Trade fair', dateFrom: '2026-03-10', dateTo: '2026-03-12', color: 'info'},
  {key: 'c', title: 'Delivery', dateFrom: '2026-03-10', dateTo: '2026-03-10', href: '/orders/7'},
  {key: 'd', title: 'Inventory', dateFrom: '2026-03-10', dateTo: '2026-03-10', color: '#ffd'},
];

const base = {month: '2026-03', items: ITEMS, today: '2026-03-11', locale: 'en-US'};

const cell = (date: string) => document.querySelector<HTMLElement>(`[data-date="${date}"]`)!;

describe('monthDates', () => {
  it('covers the month in whole weeks from Monday', () => {
    const dates = monthDates('2026-03');
    expect(dates[0]).toBe('2026-02-23');
    expect(dates.at(-1)).toBe('2026-04-05');
    expect(dates).toHaveLength(42);
  });

  it('starts the weeks on Sunday when asked', () => {
    const dates = monthDates('2026-02', 0);
    expect(dates[0]).toBe('2026-02-01');
    expect(dates.at(-1)).toBe('2026-02-28');
    expect(dates).toHaveLength(28);
  });
});

describe('MonthCalendar', () => {
  it('heads the weeks with the locale weekdays, Monday first', () => {
    render(<MonthCalendar {...base} />, {wrapper});
    expect(screen.getByText('Mon')).toBeInTheDocument();
    expect(screen.getByText('Sun')).toBeInTheDocument();
    expect(cell('2026-02-23')).toBeInTheDocument();
  });

  it('marks today as the current date', () => {
    render(<MonthCalendar {...base} />, {wrapper});
    expect(within(cell('2026-03-11')).getByText('11')).toHaveAttribute('aria-current', 'date');
  });

  it('shows an entry on every day of its range', () => {
    render(<MonthCalendar {...base} />, {wrapper});
    expect(within(cell('2026-03-11')).getByText('Trade fair')).toBeInTheDocument();
    expect(within(cell('2026-03-12')).getByText('Trade fair')).toBeInTheDocument();
    expect(within(cell('2026-03-13')).queryByText('Trade fair')).not.toBeInTheDocument();
  });

  it('folds the surplus entries into a popover listing the whole day', async () => {
    const user = userEvent.setup();
    render(<MonthCalendar {...base} />, {wrapper});
    const day = cell('2026-03-10');
    expect(within(day).getByText('Team meeting')).toBeInTheDocument();
    expect(within(day).queryByText('Delivery')).not.toBeInTheDocument();
    await user.click(within(day).getByRole('button', {name: '+2 more'}));
    const popover = screen.getByRole('dialog', {name: 'Tuesday, March 10, 2026'});
    expect(within(popover).getByRole('link', {name: 'Delivery'})).toHaveAttribute(
      'href',
      '/orders/7'
    );
    expect(within(popover).getByText('Inventory')).toBeInTheDocument();
  });

  it('takes localised labels', () => {
    render(
      <MonthCalendar
        {...base}
        labels={{more: (count) => `${count} others`}}
        onDayClick={vi.fn()}
      />,
      {wrapper}
    );
    expect(screen.getByRole('button', {name: '2 others'})).toBeInTheDocument();
  });

  it('reports a click on a day, from its date or its free space', async () => {
    const user = userEvent.setup();
    const onDayClick = vi.fn();
    render(<MonthCalendar {...base} onDayClick={onDayClick} labels={{dayClick: 'New event'}} />, {
      wrapper,
    });
    await user.click(screen.getByRole('button', {name: 'New event: Friday, March 20, 2026'}));
    expect(onDayClick).toHaveBeenLastCalledWith('2026-03-20');
    await user.click(cell('2026-03-21'));
    expect(onDayClick).toHaveBeenLastCalledWith('2026-03-21');
  });

  it('reports a click on an entry without a click on its day', async () => {
    const user = userEvent.setup();
    const onDayClick = vi.fn();
    const onItemClick = vi.fn();
    render(<MonthCalendar {...base} onDayClick={onDayClick} onItemClick={onItemClick} />, {
      wrapper,
    });
    await user.click(within(cell('2026-03-11')).getByRole('button', {name: 'Trade fair'}));
    expect(onItemClick).toHaveBeenCalledWith(ITEMS[1]);
    expect(onDayClick).not.toHaveBeenCalled();
  });

  it('activates the day button by keyboard', async () => {
    const user = userEvent.setup();
    const onDayClick = vi.fn();
    render(<MonthCalendar {...base} onDayClick={onDayClick} />, {wrapper});
    screen.getByRole('button', {name: 'New item: Sunday, March 1, 2026'}).focus();
    await user.keyboard('{Enter}');
    expect(onDayClick).toHaveBeenCalledWith('2026-03-01');
  });
});
