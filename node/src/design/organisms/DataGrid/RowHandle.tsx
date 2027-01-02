import React, {useRef} from 'react';
import {DraggableCore, type DraggableEventHandler} from 'react-draggable';
import {getEventClientPoint} from '@foundation/utils/dragEvents';
import {Box} from '@mui/material';
import {DragHandle} from '../../molecules/DragHandle';
import {DRAG_HANDLE_ATTR} from './constants';

type RowHandleProps = {
  label: string;
  onStart: () => void;
  onMove: (handle: HTMLElement, y: number) => void;
  onStop: () => void;
  onStep: (step: -1 | 1) => void;
};

/** The drag handle of one row: dragged by the pointer, or moved a step by the arrow keys. */
export const RowHandle = ({label, onStart, onMove, onStop, onStep}: RowHandleProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const handleDrag: DraggableEventHandler = (event) => {
    const point = getEventClientPoint(event as MouseEvent | TouchEvent);
    if (ref.current && point) onMove(ref.current, point.y);
  };
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    // Keeps the grid's own cell navigation from taking the arrow keys.
    event.preventDefault();
    event.stopPropagation();
    onStep(event.key === 'ArrowUp' ? -1 : 1);
  };
  return (
    <DraggableCore nodeRef={ref} onStart={onStart} onDrag={handleDrag} onStop={onStop}>
      <Box
        ref={ref}
        role={'button'}
        tabIndex={0}
        aria-label={label}
        {...{[DRAG_HANDLE_ATTR]: ''}}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={handleKeyDown}
        sx={(theme) => ({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          touchAction: 'none',
          outline: 'none',
          '&:focus-visible > *': {
            outline: `2px solid ${theme.palette.primary.main}`,
            borderRadius: `${theme.radius.sm}px`,
          },
        })}
      >
        <DragHandle />
      </Box>
    </DraggableCore>
  );
};
