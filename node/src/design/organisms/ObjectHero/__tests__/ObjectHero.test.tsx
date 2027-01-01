import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {ObjectHero} from '../ObjectHero';

const theme = createLightTheme();
const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

const DETAILS = [
  {title: 'Location', items: [{label: 'City', value: 'Springfield'}]},
  {title: 'Ownership', items: [{label: 'Owner', value: 'Peter Harris'}]},
];

describe('ObjectHero', () => {
  it('renders the band with its metrics and statuses', () => {
    render(
      <ObjectHero
        title={'62 Maple Street'}
        category={'Property'}
        attributes={['Unit 4B', 'flat']}
        metrics={[{value: '3', label: 'Contracts', caption: '+1', tone: 'positive'}]}
        statuses={[{label: 'Active', color: 'success'}]}
      />,
      {wrapper}
    );
    expect(screen.getByRole('heading', {name: '62 Maple Street'})).toBeInTheDocument();
    expect(screen.getByText('Property')).toBeInTheDocument();
    expect(screen.getByText(/Unit 4B/)).toBeInTheDocument();
    expect(screen.getByText('Contracts')).toBeInTheDocument();
    expect(screen.getByText('+1')).toHaveStyle({color: theme.palette.success.main});
    expect(screen.getByText('Active')).toHaveStyle({color: theme.palette.success.main});
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders the card with its facts, value and actions', () => {
    render(
      <ObjectHero
        variant={'card'}
        title={'Riverside Offices'}
        facts={[{label: 'Manager', value: 'Anna Cole'}]}
        value={{label: 'Value', value: '$12.4m', caption: 'Income approach'}}
        actions={<button type={'button'}>Export</button>}
      />,
      {wrapper}
    );
    expect(screen.getByRole('heading', {level: 1, name: 'Riverside Offices'})).toBeInTheDocument();
    expect(screen.getByText('Manager')).toBeInTheDocument();
    expect(screen.getByText('Anna Cole')).toBeInTheDocument();
    expect(screen.getByText('$12.4m')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText('Income approach')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Export'})).toBeInTheDocument();
  });

  it('toggles the details on its own', async () => {
    render(<ObjectHero variant={'card'} title={'Riverside Offices'} details={DETAILS} />, {
      wrapper,
    });
    const toggle = screen.getByRole('button', {name: 'Show details'});
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Springfield')).not.toBeInTheDocument();

    await userEvent.click(toggle);
    expect(screen.getByRole('button', {name: 'Hide details'})).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByText('Location')).toBeInTheDocument();
    expect(screen.getByText('Springfield')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', {name: 'Hide details'}));
    await waitFor(() => expect(screen.queryByText('Springfield')).not.toBeInTheDocument());
  });

  it('follows detailsOpen when controlled', async () => {
    const onDetailsOpenChange = vi.fn();
    render(
      <ObjectHero
        title={'Riverside Offices'}
        details={DETAILS}
        detailsOpen
        onDetailsOpenChange={onDetailsOpenChange}
        labels={{hideDetails: 'Collapse'}}
      />,
      {wrapper}
    );
    expect(screen.getByText('Peter Harris')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', {name: 'Collapse'}));
    expect(onDetailsOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByText('Peter Harris')).toBeInTheDocument();
  });

  it('renders skeletons instead of metrics and statuses while loading', () => {
    render(
      <ObjectHero
        title={'62 Maple Street'}
        metrics={[{value: '3', label: 'Contracts'}]}
        statuses={[{label: 'Active'}]}
        loading
      />,
      {wrapper}
    );
    expect(screen.queryByText('62 Maple Street')).not.toBeInTheDocument();
    expect(screen.queryByText('Contracts')).not.toBeInTheDocument();
    expect(screen.queryByText('Active')).not.toBeInTheDocument();
  });
});
