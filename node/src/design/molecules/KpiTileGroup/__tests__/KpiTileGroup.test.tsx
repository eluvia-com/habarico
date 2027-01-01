import React, {useState} from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {KpiTileGroup, type KpiTileItem} from '../KpiTileGroup';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>{children}</ThemeProvider>
);

const ITEMS: KpiTileItem[] = [
  {key: 'revenue', label: 'Revenue', value: '12.4', caption: 'USD m · +3.7', tone: 'positive'},
  {key: 'costs', label: 'Costs', value: '8.1', caption: 'USD m · +1.2', tone: 'negative'},
  {key: 'margin', label: 'Margin', value: '34 %'},
];

const Selectable = ({onSelect}: {onSelect?: (key: string) => void}) => {
  const [selected, setSelected] = useState('revenue');
  return (
    <KpiTileGroup
      items={ITEMS}
      selected={selected}
      onSelect={(key) => {
        setSelected(key);
        onSelect?.(key);
      }}
      controls={'trend'}
      ariaLabel={'Indicators'}
    />
  );
};

describe('KpiTileGroup', () => {
  it('is a list of static tiles without onSelect', () => {
    render(<KpiTileGroup items={ITEMS} ariaLabel={'Indicators'} />, {wrapper});
    expect(screen.getByRole('list', {name: 'Indicators'})).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('is a tab list whose tabs control the given panel', () => {
    render(<Selectable />, {wrapper});
    expect(screen.getByRole('tablist', {name: 'Indicators'})).toBeInTheDocument();
    const tab = screen.getByRole('tab', {name: /Revenue/});
    expect(tab).toHaveAttribute('aria-selected', 'true');
    expect(tab).toHaveAttribute('aria-controls', 'trend');
    expect(tab).toHaveAttribute('id', 'trend-revenue');
    expect(tab).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', {name: /Costs/})).toHaveAttribute('tabindex', '-1');
  });

  it('selects a tile on click', async () => {
    const onSelect = vi.fn();
    render(<Selectable onSelect={onSelect} />, {wrapper});
    await userEvent.click(screen.getByRole('tab', {name: /Costs/}));
    expect(onSelect).toHaveBeenCalledWith('costs');
    expect(screen.getByRole('tab', {name: /Costs/})).toHaveAttribute('aria-selected', 'true');
  });

  it('moves the selection and focus with the arrow, Home and End keys, wrapping around', async () => {
    render(<Selectable />, {wrapper});
    await userEvent.tab();
    expect(screen.getByRole('tab', {name: /Revenue/})).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', {name: /Costs/})).toHaveFocus();
    expect(screen.getByRole('tab', {name: /Costs/})).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{End}');
    expect(screen.getByRole('tab', {name: /Margin/})).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', {name: /Revenue/})).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', {name: /Margin/})).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('tab', {name: /Revenue/})).toHaveAttribute('aria-selected', 'true');
  });
});
