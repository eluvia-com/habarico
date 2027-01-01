import React, {useRef} from 'react';
import {Box} from '@mui/material';
import {KpiTile, type KpiTileProps} from '../KpiTile';

/** One tile of the group: the tile's content plus a key unique within the group. */
export type KpiTileItem = Omit<
  KpiTileProps,
  'selected' | 'onSelect' | 'onKeyDown' | 'id' | 'controls' | 'tabIndex'
> & {key: string};

export type KpiTileGroupProps = {
  items: KpiTileItem[];
  /** Key of the selected tile; with `onSelect` the group is a tab list. */
  selected?: string;
  /** Called with the key of the tile picked by click or keyboard; omit for static tiles. */
  onSelect?: (key: string) => void;
  /** Id of the panel the tabs control; each tab's id is `${controls}-${key}`. */
  controls?: string;
  /** Accessible name of the list or tab list. */
  ariaLabel: string;
  /** Minimum tile width in px; the grid fits as many tiles per row as it can. Defaults to 150. */
  minTileWidth?: number;
};

const KEY_TARGET: Record<string, (index: number, last: number) => number> = {
  ArrowRight: (index) => index + 1,
  ArrowLeft: (index) => index - 1,
  Home: () => 0,
  End: (_index, last) => last,
};

/**
 * A row of statistic tiles. With `onSelect` it is a tab list: one tile is selected, and the arrow
 * keys (wrapping around), Home and End move the selection and the focus.
 */
export const KpiTileGroup = ({
  items,
  selected,
  onSelect,
  controls,
  ariaLabel,
  minTileWidth = 150,
}: KpiTileGroupProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const target = KEY_TARGET[event.key];
    if (!target || !onSelect) return;
    event.preventDefault();
    const next = (target(index, items.length - 1) + items.length) % items.length;
    onSelect(items[next].key);
    ref.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <Box
      ref={ref}
      role={onSelect ? 'tablist' : 'list'}
      aria-label={ariaLabel}
      sx={{
        display: 'grid',
        gap: 1.5,
        gridTemplateColumns: `repeat(auto-fit, minmax(${minTileWidth}px, 1fr))`,
      }}
    >
      {items.map(({key, ...item}, index) =>
        onSelect ? (
          <KpiTile
            key={key}
            {...item}
            id={controls ? `${controls}-${key}` : undefined}
            controls={controls}
            selected={selected === key}
            tabIndex={selected === key ? 0 : -1}
            onSelect={() => onSelect(key)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          />
        ) : (
          // The list item stretches its tile to the row height, like the tabs do.
          <Box key={key} role={'listitem'} sx={{display: 'grid'}}>
            <KpiTile {...item} selected={selected === key} />
          </Box>
        )
      )}
    </Box>
  );
};
