import React from 'react';
import {describe, expect, it, vi} from 'vitest';
import {createLightTheme} from '@design/theme';
import {ThemeProvider} from '@mui/material';
import {render, screen} from '@testing-library/react';
import {DraggableImagePanel} from '../DraggableImagePanel';

const wrapper = ({children}: {children: React.ReactNode}) => (
  <ThemeProvider theme={createLightTheme()}>{children}</ThemeProvider>
);

const renderPanel = (props: Partial<React.ComponentProps<typeof DraggableImagePanel>> = {}) =>
  render(
    <DraggableImagePanel
      src={'/product.jpg'}
      alt={'Product photo'}
      index={0}
      onDropItem={vi.fn()}
      itemClassName={'gallery-item'}
      actions={<button>Delete</button>}
      {...props}
    />,
    {wrapper}
  );

describe('DraggableImagePanel', () => {
  it('renders the image panel without any record context', () => {
    renderPanel();
    expect(screen.getByAltText('Product photo')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Delete'})).toBeInTheDocument();
  });

  it('shows a labelled drag handle in the actions while draggable', () => {
    renderPanel({draggable: true});
    expect(screen.getByLabelText('Drag to reorder')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Delete'})).toBeInTheDocument();
  });

  it('takes the drag handle name from labels', () => {
    renderPanel({draggable: true, labels: {dragHandle: 'Move photo'}});
    expect(screen.getByLabelText('Move photo')).toBeInTheDocument();
  });

  it('shows no drag handle when not draggable', () => {
    renderPanel();
    expect(screen.queryByLabelText('Drag to reorder')).not.toBeInTheDocument();
  });
});
