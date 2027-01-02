import React from 'react';
import {varAlpha} from '@design/theme/utils';
import {Box, ButtonBase, SxProps, Theme, Typography} from '@mui/material';

/** Whether a change is good, bad or neither; colours the caption. */
export type KpiTone = 'positive' | 'negative' | 'neutral';

export type KpiTileProps = {
  /** Name of the indicator, shown as an overline. */
  label: React.ReactNode;
  /** The figure, already formatted. */
  value: React.ReactNode;
  /** Unit and change under the value, e.g. "USD m · +3.7". */
  caption?: React.ReactNode;
  /** Colour of the caption. Defaults to `neutral`. */
  tone?: KpiTone;
  /** Highlights the tile as the selected tab. */
  selected?: boolean;
  /** Makes the tile a tab that selects the indicator it stands for; omit for a static tile. */
  onSelect?: () => void;
  /** Key handler of the tab, used by `KpiTileGroup` for arrow navigation. */
  onKeyDown?: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
  /** Id of the tab. */
  id?: string;
  /** Id of the panel the tab controls. */
  controls?: string;
  /** Tab order of the tab; `KpiTileGroup` keeps only the selected tile in it. */
  tabIndex?: number;
  /** Extra styles merged onto the tile. */
  sx?: SxProps<Theme>;
};

const TONE_COLOR: Record<KpiTone, string> = {
  positive: 'success.main',
  negative: 'error.main',
  neutral: 'text.secondary',
};

const tileStyles = (theme: Theme, selected: boolean) =>
  ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    textAlign: 'left',
    gap: 0.25,
    px: 2,
    py: 1.5,
    minWidth: 0,
    borderRadius: `${theme.radius.md}px`,
    boxShadow: selected
      ? `inset 0 0 0 2px ${theme.palette.primary.main}`
      : theme.customShadows.card,
    backgroundColor: selected
      ? varAlpha(theme.palette.primary.mainChannel, 0.06)
      : theme.palette.background.paper,
    transition: theme.transitions.create(['box-shadow', 'background-color']),
  }) as const;

/** A statistic tile: a label, a large figure and a toned caption; optionally a selectable tab. */
export const KpiTile = ({
  label,
  value,
  caption,
  tone = 'neutral',
  selected = false,
  onSelect,
  onKeyDown,
  id,
  controls,
  tabIndex,
  sx,
}: KpiTileProps) => {
  const extraSx = Array.isArray(sx) ? sx : [sx];
  const content = (
    <>
      <Typography
        variant={'overline'}
        sx={{color: 'text.secondary', lineHeight: 1.6, whiteSpace: 'nowrap'}}
      >
        {label}
      </Typography>
      <Typography variant={'h5'} component={'strong'} sx={{whiteSpace: 'nowrap'}}>
        {value}
      </Typography>
      {caption != null && caption !== '' && (
        <Typography variant={'caption'} sx={{color: TONE_COLOR[tone]}}>
          {caption}
        </Typography>
      )}
    </>
  );

  if (!onSelect) {
    return (
      <Box id={id} sx={[(theme) => tileStyles(theme, selected), ...extraSx]}>
        {content}
      </Box>
    );
  }

  return (
    <ButtonBase
      id={id}
      role={'tab'}
      aria-selected={selected}
      aria-controls={controls}
      tabIndex={tabIndex}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      sx={[
        (theme) => tileStyles(theme, selected),
        (theme) => ({
          '&:hover': {
            backgroundColor: selected
              ? varAlpha(theme.palette.primary.mainChannel, 0.1)
              : theme.palette.action.hover,
          },
          '&.Mui-focusVisible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: 2,
          },
        }),
        ...extraSx,
      ]}
    >
      {content}
    </ButtonBase>
  );
};
