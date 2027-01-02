import React, {useRef, useState} from 'react';
import {DraggableCore, type DraggableEventHandler} from 'react-draggable';
import {getEventClientPoint} from '@foundation/utils/dragEvents';
import {Box} from '@mui/material';
import {DragHandle} from '../../atoms/DragHandle';
import {ImagePanel, type ImagePanelProps} from '../ImagePanel';

/** Accessible names of the draggable image panel. */
export type DraggableImagePanelLabels = {
  /** Name of the drag handle. */
  dragHandle: string;
};

const DEFAULT_LABELS: DraggableImagePanelLabels = {dragHandle: 'Drag to reorder'};

// Marks the draggable wrapper, so a drag finds the panel under the pointer.
const PANEL_CLASS = 'DraggableImagePanel';

export type DraggableImagePanelProps = ImagePanelProps & {
  /** Position of the item, compared with its position after a drop. */
  index: number;
  /** Drop handler: gets the slot the item landed in, when other than `index`. */
  onDropItem: (index: number) => void;
  /** Whether the panel can be dragged; shows the drag handle in its actions. */
  draggable?: boolean;
  /**
   * Class of the grid item wrapping each panel. Items are reordered within their MUI
   * `Grid container`, so every panel must sit in its own item carrying this class.
   */
  itemClassName: string;
  /** Accessible names; English fallbacks are used for anything omitted. */
  labels?: Partial<DraggableImagePanelLabels>;
};

/**
 * An `ImagePanel` that reorders by dragging among its siblings in a MUI `Grid container`. While
 * dragged, its grid item moves before the one under the pointer and the panel is highlighted; on
 * the drop it reports the new position read off the DOM order. Works with mouse and touch.
 */
export const DraggableImagePanel = ({
  index,
  onDropItem,
  draggable = false,
  itemClassName,
  labels,
  actions,
  sx,
  ...props
}: DraggableImagePanelProps) => {
  const ref = useRef<HTMLDivElement>(null);
  // Set on the first move, so a plain click does not flash the highlight.
  const [dragging, setDragging] = useState(false);
  const {dragHandle} = {...DEFAULT_LABELS, ...labels};

  const handleDrag: DraggableEventHandler = (event) => {
    if (!dragging) setDragging(true);
    const point = getEventClientPoint(event as MouseEvent | TouchEvent);
    const selectedRoot = ref.current?.closest(`.${itemClassName}`);
    if (!point || !selectedRoot) return;
    selectedRoot.classList.add('drag-active');
    const grid = selectedRoot.closest('.MuiGrid-container');
    let dropRoot = document
      .elementFromPoint(point.x, point.y)
      ?.closest(`.${PANEL_CLASS}`)
      ?.closest(`.${itemClassName}`);
    if (!grid || !dropRoot || dropRoot === selectedRoot) return;
    if (grid !== dropRoot.closest('.MuiGrid-container')) return;
    if (dropRoot === selectedRoot.nextSibling) dropRoot = dropRoot.nextSibling as Element | null;
    grid.insertBefore(selectedRoot, dropRoot ?? null);
  };

  // Reads the new position off the DOM order the drag left behind rather than tallying it during
  // the drag, which can drift when the pointer lingers over the last tile.
  const handleDragStop: DraggableEventHandler = () => {
    setDragging(false);
    const selectedRoot = ref.current?.closest(`.${itemClassName}`);
    selectedRoot?.classList.remove('drag-active');
    const grid = selectedRoot?.closest('.MuiGrid-container');
    if (!selectedRoot || !grid) return;
    const newIndex = Array.prototype.indexOf.call(grid.children, selectedRoot);
    if (newIndex !== -1 && newIndex !== index) onDropItem(newIndex);
  };

  return (
    <DraggableCore disabled={!draggable} onDrag={handleDrag} onStop={handleDragStop} nodeRef={ref}>
      <Box
        className={PANEL_CLASS}
        data-index={index}
        ref={ref}
        sx={draggable ? {cursor: 'move', touchAction: 'none'} : undefined}
      >
        <ImagePanel
          {...props}
          sx={[
            ...(Array.isArray(sx) ? sx : [sx]),
            dragging && {
              outline: 2,
              outlineColor: 'primary.main',
              boxShadow: (theme) => theme.customShadows.dropdown,
              transform: 'scale(1.03)',
              position: 'relative',
              zIndex: 1,
            },
          ]}
          actions={
            draggable ? (
              <>
                <DragHandle aria-label={dragHandle} sx={{alignSelf: 'center', ml: 0.5}} />
                <Box sx={{flexGrow: 1}} />
                {actions}
              </>
            ) : (
              actions
            )
          }
        />
      </Box>
    </DraggableCore>
  );
};
