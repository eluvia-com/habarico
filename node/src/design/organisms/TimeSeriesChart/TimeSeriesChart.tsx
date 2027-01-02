import React, {type ReactNode, useMemo} from 'react';
import type {ColorType} from '@design/theme/core';
import {Box, Typography, useTheme} from '@mui/material';
import {ChartsReferenceLine} from '@mui/x-charts/ChartsReferenceLine';
import {LineChart, lineClasses} from '@mui/x-charts/LineChart';
import {useDrawingArea, useXScale, useYScale} from '@mui/x-charts/hooks';

/** Colour of a line, a legend key or an annotation: a palette colour, `grey` or `event`. */
export type TimeSeriesColor = ColorType | 'grey' | 'event';

export type TimeSeries = {
  id: string;
  label: string;
  /** One value per point of `x`; `null` leaves a gap. */
  data: (number | null)[];
  /** Defaults to `primary`. */
  color?: Exclude<TimeSeriesColor, 'event'>;
  /** `dashed` for a compared or planned series. */
  variant?: 'solid' | 'dashed';
  /** Draws a mark on every point; defaults to `true`. */
  showMarks?: boolean;
};

/** A point drawn over the lines: a `diamond` for an event, a `ring` around a compared value. */
export type TimeSeriesAnnotation = {
  x: Date;
  y: number;
  shape: 'diamond' | 'ring';
  label?: string;
  /** Fill of a diamond; defaults to `event`. */
  color?: ColorType | 'event';
};

export type TimeSeriesLegendItem = {
  label: ReactNode;
  shape: 'line' | 'dashed' | 'dot' | 'diamond' | 'ring';
  color?: TimeSeriesColor;
};

export type TimeSeriesChartProps = {
  /** Points of the time axis. */
  x: Date[];
  series: TimeSeries[];
  annotations?: TimeSeriesAnnotation[];
  /** The open period, drawn as a dotted vertical marker with a label. */
  current?: {x: Date; label: string};
  legend?: TimeSeriesLegendItem[];
  /** Locale of the default value and date formats; the browser's when omitted. */
  locale?: string;
  /** Formats a value on the axis and in the tooltip; replaces the locale number format. */
  valueFormatter?: (value: number | null) => string;
  /** Tick and tooltip label of an x value; replaces the locale month and year. */
  xFormatter?: (value: Date) => string;
  /** Height of the plot in px. */
  height?: number;
  /** Fixed value range, e.g. to share one scale across several charts. */
  yDomain?: {min: number; max: number};
  /** Straight segments (the default) or a step line. */
  curve?: 'linear' | 'step';
  /** Accessible name of the chart. */
  ariaLabel: string;
};

const DASH = '6 4';
/** Space at a plot edge within which an annotation label grows inwards. */
const EDGE_LABEL_SPACE = 40;

const useColor = () => {
  const theme = useTheme();
  return (color: TimeSeriesColor = 'primary') => {
    if (color === 'grey') return theme.palette.grey[500];
    if (color === 'event') return theme.palette.secondary.main;
    return theme.palette[color].main;
  };
};

const Annotations = ({items}: {items: TimeSeriesAnnotation[]}) => {
  const xScale = useXScale<'time'>();
  const yScale = useYScale();
  const color = useColor();
  const theme = useTheme();
  const area = useDrawingArea();
  const anchorOf = (cx: number) => {
    if (cx - area.left < EDGE_LABEL_SPACE) return 'start';
    if (area.left + area.width - cx < EDGE_LABEL_SPACE) return 'end';
    return 'middle';
  };
  return (
    <g data-testid={'time-series-annotations'}>
      {items.map((annotation) => {
        const cx = xScale(annotation.x) ?? 0;
        const cy = yScale(annotation.y) ?? 0;
        return (
          <g key={`${annotation.shape}-${annotation.x.getTime()}-${annotation.y}`}>
            {annotation.shape === 'diamond' ? (
              <rect
                x={cx - 5}
                y={cy - 5}
                width={10}
                height={10}
                fill={color(annotation.color ?? 'event')}
                transform={`rotate(45 ${cx} ${cy})`}
              />
            ) : (
              <circle
                cx={cx}
                cy={cy}
                r={9}
                fill={'none'}
                stroke={theme.palette.text.primary}
                strokeWidth={1.5}
              />
            )}
            {annotation.label && (
              <text
                x={cx}
                y={cy - 14}
                textAnchor={anchorOf(cx)}
                fontSize={12}
                fontWeight={600}
                fill={theme.palette.text.primary}
              >
                {annotation.label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

const LegendKey = ({item}: {item: TimeSeriesLegendItem}) => {
  const color = useColor()(item.color);
  const theme = useTheme();
  // The chart's point mark: a hollow circle in the series colour.
  const mark = (
    <Box
      sx={{
        width: 10,
        height: 10,
        borderRadius: '50%',
        border: `2px solid ${color}`,
        bgcolor: 'background.paper',
      }}
    />
  );
  const shape = {
    line: <Box sx={{width: 16, height: 2, bgcolor: color}} />,
    dashed: <Box sx={{width: 16, borderTop: `2px dashed ${color}`}} />,
    dot: mark,
    diamond: <Box sx={{width: 9, height: 9, bgcolor: color, transform: 'rotate(45deg)'}} />,
    // The chart's ring, as large as in the plot, around a point mark.
    ring: (
      <Box
        sx={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          border: `1.5px solid ${theme.palette.text.primary}`,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {mark}
      </Box>
    ),
  }[item.shape];
  return (
    <Box component={'li'} sx={{display: 'inline-flex', alignItems: 'center', gap: 0.75}}>
      <Box component={'span'} aria-hidden sx={{display: 'inline-flex'}}>
        {shape}
      </Box>
      <Typography component={'span'} variant={'body2'} sx={{color: 'text.secondary'}}>
        {item.label}
      </Typography>
    </Box>
  );
};

/**
 * A line chart over a time axis for statistics panels: solid and dashed (compared or planned)
 * series, annotated events and compared values, a marker of the open period and a legend.
 */
export const TimeSeriesChart = ({
  x,
  series,
  annotations,
  current,
  legend,
  locale,
  valueFormatter,
  xFormatter,
  height = 260,
  yDomain,
  curve = 'linear',
  ariaLabel,
}: TimeSeriesChartProps) => {
  const color = useColor();
  const theme = useTheme();
  const formatX = useMemo(() => {
    if (xFormatter) return xFormatter;
    const format = new Intl.DateTimeFormat(locale, {month: 'short', year: 'numeric'});
    return (value: Date) => format.format(value);
  }, [locale, xFormatter]);
  const formatValue = useMemo(() => {
    if (valueFormatter) return valueFormatter;
    const format = new Intl.NumberFormat(locale);
    return (value: number | null) => (value === null ? '' : format.format(value));
  }, [locale, valueFormatter]);
  // An event diamond replaces the point mark beneath it.
  const eventTimes = new Set(
    (annotations ?? []).filter((a) => a.shape === 'diamond').map((a) => a.x.getTime())
  );
  const dashedSx = Object.fromEntries(
    series
      .filter((s) => s.variant === 'dashed')
      .map((s) => [`& .${lineClasses.line}[data-series="${s.id}"]`, {strokeDasharray: DASH}])
  );
  return (
    <Box sx={{display: 'flex', flexDirection: 'column', gap: 1}}>
      {!!legend?.length && (
        <Box
          component={'ul'}
          sx={{display: 'flex', flexWrap: 'wrap', gap: 2, m: 0, p: 0, listStyle: 'none'}}
        >
          {legend.map((item, index) => (
            <LegendKey key={index} item={item} />
          ))}
        </Box>
      )}
      <Box role={'img'} aria-label={ariaLabel}>
        <LineChart
          height={height}
          hideLegend
          margin={{top: 24, right: 16, bottom: 8, left: 8}}
          xAxis={[{data: x, scaleType: 'time', valueFormatter: formatX, tickNumber: 6}]}
          yAxis={[{valueFormatter: (v: number) => formatValue(v), width: 56, ...yDomain}]}
          grid={{horizontal: true}}
          series={series.map((s) => ({
            id: s.id,
            label: s.label,
            data: s.data,
            color: color(s.color),
            showMark: (s.showMarks ?? true) && (({index}) => !eventTimes.has(x[index]?.getTime())),
            shape: 'circle',
            curve,
            connectNulls: false,
            valueFormatter: (v: number | null) => formatValue(v),
          }))}
          sx={dashedSx}
        >
          {current && (
            <ChartsReferenceLine
              x={current.x}
              label={current.label}
              labelAlign={'start'}
              lineStyle={{strokeDasharray: '3 3', stroke: theme.palette.text.disabled}}
              labelStyle={{fontSize: 12, fontWeight: 600, fill: theme.palette.text.primary}}
            />
          )}
          {!!annotations?.length && <Annotations items={annotations} />}
        </LineChart>
      </Box>
    </Box>
  );
};
