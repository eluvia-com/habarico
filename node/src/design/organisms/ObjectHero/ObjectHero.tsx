import React, {useState} from 'react';
import {Icon, IconType} from '@design/atoms/Icon';
import {StatusDot} from '@design/atoms/StatusDot';
import {KpiTile, type KpiTone} from '@design/molecules/KpiTile';
import {PropertyItem} from '@design/molecules/PropertyItem';
import {PropertyList} from '@design/molecules/PropertyList';
import type {ColorType} from '@design/theme/core';
import {
  Box,
  Chip,
  Collapse,
  Divider,
  IconButton,
  Skeleton,
  Stack,
  SxProps,
  Theme,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';

/** A single KPI tile: a caption over a bold figure. */
export type ObjectHeroMetric = {
  /** Prominent figure, e.g. `1` or `'3'`. */
  value: React.ReactNode;
  /** Name of the figure, e.g. "Management contract". */
  label: React.ReactNode;
  /** Unit or change under the value, e.g. "+1 this year". */
  caption?: React.ReactNode;
  /** Colour of the caption. Defaults to `neutral`. */
  tone?: KpiTone;
};

/** A trailing status line: an indicator (dot, or icon) plus text. */
export type ObjectHeroStatus = {
  /** Status text, e.g. "Active property". */
  label: React.ReactNode;
  /**
   * Semantic color. When set, both the indicator and the text are tinted with
   * `theme.palette[color].main`; when omitted, a neutral dot with default text.
   */
  color?: ColorType;
  /** Glyph drawn inside the dot, e.g. `IconType.Check` for a completeness indicator. */
  icon?: IconType | string;
};

/** A labelled fact beside the identity, e.g. the manager or the state of the source data. */
export type ObjectHeroFact = {label: React.ReactNode; value: React.ReactNode};

/** The headline figure at the trailing edge, e.g. the current valuation. */
export type ObjectHeroValue = {
  label: React.ReactNode;
  value: React.ReactNode;
  /** Muted line under the value, e.g. the method or the change. */
  caption?: React.ReactNode;
};

/** A titled group of the collapsible details. */
export type ObjectHeroDetailGroup = {title: React.ReactNode; items: ObjectHeroFact[]};

/** Tooltips and accessible names of the details toggle. */
export type ObjectHeroLabels = {
  showDetails: string;
  hideDetails: string;
};

const DEFAULT_LABELS: ObjectHeroLabels = {showDetails: 'Show details', hideDetails: 'Hide details'};

export type ObjectHeroProps = {
  /** `band` sits on the page background; `card` is a paper surface with a compact heading. */
  variant?: 'band' | 'card';
  /** Primary heading, e.g. "62 Maple Street, Springfield". */
  title: React.ReactNode;
  /** Object type/category rendered inside a small pill Chip, e.g. "Property". */
  category?: React.ReactNode;
  /**
   * Attribute list rendered as the muted subtitle, joined by a middot (·), e.g.
   * `['Unit 4B', 'flat', '2 bed + study', '50 m²', 'Peter Harris']`. Empty/omitted → no subtitle.
   */
  attributes?: React.ReactNode[];
  /** URL of the object's photo, shown as a circular avatar. */
  image?: string;
  /**
   * Avatar fallback icon shown when `image` is absent. When neither `image` nor `icon` is
   * provided, no avatar is rendered at all.
   */
  icon?: IconType | string;
  /** Compact label–value facts beside the identity. */
  facts?: ObjectHeroFact[];
  /** KPI tiles at the trailing edge. Omitted/empty → the row is not rendered. */
  metrics?: ObjectHeroMetric[];
  /** Status indicators stacked at the trailing edge. Omitted/empty → not rendered. */
  statuses?: ObjectHeroStatus[];
  /** Headline figure at the trailing edge; announced politely when it changes. */
  value?: ObjectHeroValue;
  /** Actions before the details toggle. */
  actions?: React.ReactNode;
  /** Groups shown when the details are expanded; omit for a hero without details. */
  details?: ObjectHeroDetailGroup[];
  /** Expanded state of the details; omit to let the hero keep it. */
  detailsOpen?: boolean;
  onDetailsOpenChange?: (open: boolean) => void;
  labels?: Partial<ObjectHeroLabels>;
  /** When true, render skeleton placeholders instead of content. */
  loading?: boolean;
  /** Extra styles merged onto the root. */
  sx?: SxProps<Theme>;
};

const AVATAR_SIZE = {band: 92, card: 56} as const;
const CARD_PADDING_X = 3;

/**
 * A detail-page header: an optional circular avatar, an identity block (category chip, title and
 * a middot-separated attribute subtitle) with compact facts, and at the trailing edge KPI tiles,
 * status indicators, a headline value and actions; optional details expand below. The `band`
 * variant sits on the page background, the `card` variant on a paper surface. The row wraps on
 * narrow widths.
 */
export const ObjectHero = ({
  variant = 'band',
  title,
  category,
  attributes,
  image,
  icon,
  facts,
  metrics,
  statuses,
  value,
  actions,
  details,
  detailsOpen,
  onDetailsOpenChange,
  labels,
  loading = false,
  sx,
}: ObjectHeroProps) => {
  const [localOpen, setLocalOpen] = useState(false);
  const open = detailsOpen ?? localOpen;
  const toggle = () => {
    setLocalOpen(!open);
    onDetailsOpenChange?.(!open);
  };
  const isCard = variant === 'card';
  const hasDetails = !loading && !!details?.length;
  const gap = isCard ? 4 : 2.5;

  return (
    <Box
      component={isCard ? 'section' : 'div'}
      sx={[
        (theme) =>
          isCard
            ? {
                backgroundColor: 'background.paper',
                borderRadius: `${theme.radius.lg}px`,
                boxShadow: theme.customShadows.card,
                px: CARD_PADDING_X,
                py: 2,
              }
            : {py: 2},
        {width: '100%'},
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: isCard ? 'center' : 'flex-start',
          columnGap: gap,
          rowGap: 2,
        }}
      >
        {/* Identity and facts grow, pushing the rest to the trailing edge. */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            columnGap: gap,
            rowGap: 2,
            flexGrow: 1,
          }}
        >
          <Box sx={{display: 'flex', alignItems: 'flex-start', gap: 2.5}}>
            <HeroAvatar image={image} icon={icon} loading={loading} size={AVATAR_SIZE[variant]} />
            <Identity
              isCard={isCard}
              title={title}
              category={category}
              attributes={attributes}
              loading={loading}
            />
          </Box>
          {!loading && !!facts?.length && (
            <PropertyList orientation={'horizontal'} labelWidth={72} rowGap={0.5} columnGap={0}>
              {facts.map((fact, index) => (
                <PropertyItem key={index} label={fact.label}>
                  {fact.value}
                </PropertyItem>
              ))}
            </PropertyList>
          )}
        </Box>

        {!loading && (
          <Box sx={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2.5}}>
            {!!metrics?.length && (
              <Stack direction={'row'} spacing={1.5} sx={{flexWrap: 'wrap'}}>
                {metrics.map((metric, index) => (
                  <KpiTile
                    key={index}
                    {...metric}
                    sx={(theme) => ({minWidth: 88, boxShadow: theme.customShadows.metric})}
                  />
                ))}
              </Stack>
            )}
            {!!statuses?.length && (
              <Stack spacing={0.5}>
                {statuses.map((status, index) => (
                  <StatusItem key={index} {...status} />
                ))}
              </Stack>
            )}
            {value && <HeroValue {...value} />}
            {actions}
            {hasDetails && (
              <DetailsToggle open={open} toggle={toggle} labels={{...DEFAULT_LABELS, ...labels}} />
            )}
          </Box>
        )}
      </Box>

      {hasDetails && (
        // Spans the card edge to edge so the clipping while animating never cuts the divider.
        <Collapse in={open} unmountOnExit sx={isCard ? {mx: -CARD_PADDING_X} : undefined}>
          <Divider sx={{my: 2}} />
          <Box sx={isCard ? {px: CARD_PADDING_X} : undefined}>
            <PropertyList columns={details.length} columnGap={4}>
              {details.map((group, index) => (
                <PropertyList
                  key={index}
                  label={group.title}
                  orientation={'horizontal'}
                  labelWidth={'45%'}
                >
                  {group.items.map((item, itemIndex) => (
                    <PropertyItem key={itemIndex} label={item.label}>
                      {item.value}
                    </PropertyItem>
                  ))}
                </PropertyList>
              ))}
            </PropertyList>
          </Box>
        </Collapse>
      )}
    </Box>
  );
};

/** Joins attribute nodes with a muted middot separator. */
const joinMiddot = (items: React.ReactNode[]): React.ReactNode =>
  items
    .filter((item) => item != null && item !== '')
    .map((node, index) => (
      <React.Fragment key={index}>
        {index > 0 && (
          <Box component="span" sx={{mx: 0.75, opacity: 0.6}}>
            ·
          </Box>
        )}
        {node}
      </React.Fragment>
    ));

/** Category chip, title and attribute subtitle; the card puts the chip beside the title. */
const Identity = ({
  isCard,
  title,
  category,
  attributes,
  loading,
}: Pick<ObjectHeroProps, 'title' | 'category' | 'attributes' | 'loading'> & {isCard: boolean}) => {
  if (loading) {
    return (
      <Stack sx={{minWidth: 200}}>
        {!isCard && <Skeleton variant="rounded" width={84} height={20} sx={{mb: 1}} />}
        <Skeleton width={240} height={isCard ? 32 : 38} />
        <Skeleton width={300} height={24} />
      </Stack>
    );
  }

  const chip =
    category != null && category !== '' ? (
      <Chip
        variant="soft"
        color={isCard ? 'primary' : 'default'}
        size="small"
        label={category}
        sx={isCard ? undefined : {mb: 1}}
      />
    ) : null;

  return (
    <Stack alignItems="flex-start" sx={{minWidth: 200}}>
      {!isCard && chip}
      <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
        <Typography variant={isCard ? 'h5' : 'h4'} component={isCard ? 'h1' : 'h4'}>
          {title}
        </Typography>
        {isCard && chip}
      </Box>
      {!!attributes?.length && (
        <Typography variant="body2" sx={{color: 'text.secondary'}}>
          {joinMiddot(attributes)}
        </Typography>
      )}
    </Stack>
  );
};

/**
 * Circular photo avatar. Falls back to the `icon` prop — and, failing that, a generic broken-image
 * icon — when `image` is absent or fails to load. Renders nothing when neither `image` nor `icon`
 * is provided.
 */
const HeroAvatar = ({
  image,
  icon,
  loading,
  size,
}: Pick<ObjectHeroProps, 'image' | 'icon' | 'loading'> & {size: number}) => {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const [trackedImage, setTrackedImage] = useState(image);
  if (image !== trackedImage) {
    setTrackedImage(image);
    setFailed(false);
  }

  if (!image && !icon) return null;

  const base = {
    width: size,
    height: size,
    flexShrink: 0,
    borderRadius: '50%',
    overflow: 'hidden',
  } as const;

  if (loading) return <Skeleton variant="circular" sx={base} />;

  if (image && !failed) {
    return (
      <Box
        component="img"
        src={image}
        alt=""
        onError={() => setFailed(true)}
        sx={{...base, objectFit: 'cover', display: 'block'}}
      />
    );
  }

  return (
    <Box
      sx={{
        ...base,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.palette.divider,
        color: 'text.secondary',
      }}
    >
      <Icon icon={icon ?? 'BrokenImage'} size={Math.round(size / 3)} />
    </Box>
  );
};

/** One status line: a large `StatusDot` (with its optional glyph) and text, tinted by `color`. */
const StatusItem = ({label, color, icon}: ObjectHeroStatus) => (
  <StatusDot
    color={color ?? 'default'}
    size={'large'}
    icon={icon}
    label={
      <Typography
        component="span"
        variant="body2"
        sx={{color: color ? `${color}.main` : 'text.primary', whiteSpace: 'nowrap'}}
      >
        {label}
      </Typography>
    }
  />
);

/** The headline figure: a caption, the value and a muted line, aligned to the trailing edge. */
const HeroValue = ({label, value, caption}: ObjectHeroValue) => (
  <Box sx={{textAlign: 'right'}}>
    <Typography variant="caption" component="div" sx={{color: 'text.secondary'}}>
      {label}
    </Typography>
    <Typography variant="h5" component="div" aria-live="polite">
      {value}
    </Typography>
    {caption != null && caption !== '' && (
      <Typography variant="caption" component="div" sx={{color: 'text.secondary'}}>
        {caption}
      </Typography>
    )}
  </Box>
);

/** Chevron toggle of the details, turning like a collapsible Panel's. */
const DetailsToggle = ({
  open,
  toggle,
  labels,
}: {
  open: boolean;
  toggle: () => void;
  labels: ObjectHeroLabels;
}) => {
  const label = open ? labels.hideDetails : labels.showDetails;
  return (
    <Tooltip title={label}>
      <IconButton
        size="small"
        onClick={toggle}
        aria-expanded={open}
        aria-label={label}
        sx={{flexShrink: 0}}
      >
        <Icon
          icon={IconType.ChevronRight}
          sx={{
            width: 20,
            height: 20,
            transform: open ? 'rotate(90deg)' : 'none',
            transition: 'transform .2s',
          }}
        />
      </IconButton>
    </Tooltip>
  );
};
