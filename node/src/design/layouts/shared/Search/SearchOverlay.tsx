import React, {ReactNode} from 'react';
import {Box, Modal, Slide, SxProps, Theme} from '@mui/material';

export type SearchOverlayProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  sx?: SxProps<Theme>;
};

/**
 * The fixed search shell: the `Modal` backdrop plus a `Slide` that drops a floating panel down
 * from the top edge. The panel matches `InspectorPanel` laid horizontally — 8px from the viewport
 * edges, rounded corners and the `subtle` background gradient. The content itself (form + results)
 * is supplied via `children` — configured through the layout's `search` slot — while this wrapper
 * stays hardcoded so every consumer gets the same backdrop / slide behaviour.
 */
export const SearchOverlay = ({open, onClose, children, sx}: SearchOverlayProps) => (
  <Modal open={open} onClose={onClose}>
    <Slide direction="down" in={open} mountOnEnter unmountOnExit>
      <Box
        sx={[
          (theme) => ({
            position: 'absolute',
            top: theme.spacing(1),
            left: theme.spacing(1),
            right: theme.spacing(1),
            maxHeight: `calc(100% - ${theme.spacing(2)})`,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            borderRadius: `${theme.radius.lg}px`,
            background: theme.palette.background.gradient?.subtle,
            outline: 'none',
          }),
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {children}
      </Box>
    </Slide>
  </Modal>
);
