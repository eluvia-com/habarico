import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {InspectorPanel, InspectorSection} from '../InspectorPanel';

const renderPanel = (onClose = vi.fn()) => {
  render(
    <ThemeProvider theme={createLightTheme()}>
      <button>Outside</button>
      <InspectorPanel open onClose={onClose} title={'Filters'} subtitle={'Narrow the list'}>
        <InspectorSection label={'Status'}>
          <button>Active</button>
        </InspectorSection>
      </InspectorPanel>
    </ThemeProvider>
  );
  return onClose;
};

describe('InspectorPanel', () => {
  it('is a dialog named by its title, visible to assistive technology', () => {
    renderPanel();
    const dialog = screen.getByRole('dialog', {name: 'Filters'});
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', {name: 'Active'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Close'})).toBeInTheDocument();
    // The page behind the modal is hidden instead.
    expect(screen.queryByRole('button', {name: 'Outside'})).not.toBeInTheDocument();
  });

  it('closes on Escape and on the close button', async () => {
    const onClose = renderPanel();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', {name: 'Close'}));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('keeps the focus inside the panel', async () => {
    renderPanel();
    const dialog = screen.getByRole('dialog');
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });
});
