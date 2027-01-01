import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {Button, Menu, MenuItem, ThemeProvider} from '@mui/material';
import {fireEvent, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Panel} from '../../Panel';
import {PanelHeader} from '../PanelHeader';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>{children}</ThemeProvider>
);

const renderCollapsible = (header: React.ReactElement) => {
  const onCollapsedChange = vi.fn();
  render(
    <Panel collapsible onCollapsedChange={onCollapsedChange}>
      {header}
    </Panel>,
    {wrapper}
  );
  return onCollapsedChange;
};

const ActionsMenu = () => {
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  return (
    <>
      <Button onClick={(event) => setAnchor(event.currentTarget)}>More</Button>
      <Menu open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => setAnchor(null)}>Archive</MenuItem>
      </Menu>
    </>
  );
};

describe('PanelHeader collapse', () => {
  it('toggles a collapsible panel on a click anywhere on the header', async () => {
    const onCollapsedChange = renderCollapsible(<PanelHeader label={'Order lines'} />);
    await userEvent.click(screen.getByText('Order lines'));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('button', {name: 'Expand panel'})).toBeInTheDocument();
    await userEvent.click(screen.getByText('Order lines'));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
  });

  it('toggles once on a click on the chevron', async () => {
    const onCollapsedChange = renderCollapsible(<PanelHeader label={'Order lines'} />);
    await userEvent.click(screen.getByRole('button', {name: 'Collapse panel'}));
    expect(onCollapsedChange).toHaveBeenCalledTimes(1);
  });

  it('leaves the click on an action to the action', async () => {
    const onAction = vi.fn();
    const onCollapsedChange = renderCollapsible(
      <PanelHeader label={'Order lines'} actions={<Button onClick={onAction}>Add</Button>} />
    );
    await userEvent.click(screen.getByRole('button', {name: 'Add'}));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onCollapsedChange).not.toHaveBeenCalled();
  });

  it('ignores clicks in a menu the header opened in a portal', async () => {
    const onCollapsedChange = renderCollapsible(
      <PanelHeader label={'Order lines'} actions={<ActionsMenu />} />
    );
    await userEvent.click(screen.getByRole('button', {name: 'More'}));
    await userEvent.click(screen.getByRole('menuitem', {name: 'Archive'}));
    await userEvent.click(screen.getByRole('button', {name: 'More'}));
    fireEvent.click(document.querySelector('.MuiBackdrop-root') as HTMLElement);
    expect(onCollapsedChange).not.toHaveBeenCalled();
  });

  it('does not toggle from the header of a draggable panel', async () => {
    const onCollapsedChange = renderCollapsible(<PanelHeader label={'Order lines'} dragHandle />);
    await userEvent.click(screen.getByText('Order lines'));
    expect(onCollapsedChange).not.toHaveBeenCalled();
  });

  it('does nothing on a header click when the panel is not collapsible', async () => {
    const onCollapsedChange = vi.fn();
    render(
      <Panel onCollapsedChange={onCollapsedChange}>
        <PanelHeader label={'Order lines'} />
      </Panel>,
      {wrapper}
    );
    await userEvent.click(screen.getByText('Order lines'));
    expect(onCollapsedChange).not.toHaveBeenCalled();
  });

  it('names the chevron with the given labels', () => {
    renderCollapsible(
      <PanelHeader label={'Order lines'} labels={{collapse: 'Hide lines', expand: 'Show lines'}} />
    );
    expect(screen.getByRole('button', {name: 'Hide lines'})).toBeInTheDocument();
  });
});

describe('PanelHeader step', () => {
  it('numbers the step before the label', () => {
    render(
      <Panel>
        <PanelHeader label={'Choose a customer'} step={2} />
      </Panel>,
      {wrapper}
    );
    expect(screen.getByText('2.')).toBeInTheDocument();
    expect(screen.getByText('2.').parentElement).toHaveTextContent('2.Choose a customer');
  });
});
