import React from 'react';
import {MemoryRouter, Route, Routes, useLocation} from 'react-router-dom';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {PeriodStepper} from '../PeriodStepper';

const Location = () => <output>{useLocation().pathname}</output>;

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>
    <MemoryRouter initialEntries={['/weeks/10']}>
      {children}
      <Routes>
        <Route path={'*'} element={<Location />} />
      </Routes>
    </MemoryRouter>
  </ThemeProvider>
);

describe('PeriodStepper', () => {
  it('steps with onClick', async () => {
    const previous = vi.fn();
    const next = vi.fn();
    const current = vi.fn();
    render(
      <PeriodStepper
        label={'March 2026'}
        previous={{onClick: previous}}
        next={{onClick: next}}
        current={{onClick: current}}
      />,
      {wrapper}
    );
    await userEvent.click(screen.getByRole('button', {name: 'Previous period'}));
    await userEvent.click(screen.getByRole('button', {name: 'Next period'}));
    await userEvent.click(screen.getByRole('button', {name: 'Current period'}));
    expect(previous).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledOnce();
    expect(current).toHaveBeenCalledOnce();
    expect(screen.getByText('March 2026')).toBeInTheDocument();
  });

  it('steps with href through the router', async () => {
    render(
      <PeriodStepper
        label={'Week 10'}
        previous={{href: '/weeks/9'}}
        next={{href: '/weeks/11'}}
        current={{href: '/weeks/12'}}
      />,
      {wrapper}
    );
    expect(screen.getByRole('link', {name: 'Previous period'})).toHaveAttribute('href', '/weeks/9');
    await userEvent.click(screen.getByRole('link', {name: 'Next period'}));
    expect(screen.getByRole('status')).toHaveTextContent('/weeks/11');
    await userEvent.click(screen.getByRole('link', {name: 'Current period'}));
    expect(screen.getByRole('status')).toHaveTextContent('/weeks/12');
  });

  it('disables a step at the edge and the current period', () => {
    render(
      <PeriodStepper
        label={'Week 12'}
        previous={{href: '/weeks/11'}}
        next={{href: '/weeks/13', disabled: true}}
        current={{href: '/weeks/12', disabled: true}}
      />,
      {wrapper}
    );
    expect(screen.getByRole('button', {name: 'Next period'})).toBeDisabled();
    expect(screen.getByRole('button', {name: 'Current period'})).toBeDisabled();
    expect(screen.getByRole('link', {name: 'Previous period'})).toBeEnabled();
    expect(screen.queryByRole('link', {name: 'Next period'})).not.toBeInTheDocument();
  });

  it('names the arrows and the current button from labels', () => {
    render(
      <PeriodStepper
        label={'Week 10'}
        previous={{onClick: vi.fn()}}
        next={{onClick: vi.fn()}}
        current={{onClick: vi.fn()}}
        labels={{previous: 'Earlier week', next: 'Later week', current: 'This week'}}
      />,
      {wrapper}
    );
    expect(screen.getByRole('button', {name: 'Earlier week'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Later week'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'This week'})).toBeInTheDocument();
  });

  it('renders custom content between the arrows and omits the current button', () => {
    render(
      <PeriodStepper
        label={<input aria-label={'From'} />}
        previous={{onClick: vi.fn()}}
        next={{onClick: vi.fn()}}
      />,
      {wrapper}
    );
    expect(screen.getByRole('textbox', {name: 'From'})).toBeInTheDocument();
    expect(screen.queryByRole('button', {name: 'Current period'})).not.toBeInTheDocument();
  });
});
