import React from 'react';
import {IconButton, Stack, type SxProps, type Theme, Tooltip, Typography} from '@mui/material';
import {Button} from '../../atoms/Button';
import {Icon, IconType} from '../../atoms/Icon';
import {RouterLink} from '../../atoms/RouterLink';
import {DEFAULT_PERIOD_STEPPER_LABELS, type PeriodStepperLabels} from './constants';

/** One step of the stepper: a click handler, or a link opened through the router. */
export type PeriodStep = {
  onClick?: () => void;
  href?: string;
  /** The step is unavailable, e.g. at the edge of the range or on the current period. */
  disabled?: boolean;
};

export type PeriodStepperProps = {
  /** The period shown; a string renders as a centred caption, any other node as it is. */
  label: React.ReactNode;
  previous: PeriodStep;
  next: PeriodStep;
  /** The button back to the current period; none when omitted. */
  current?: PeriodStep;
  /** Minimum width of the label, so the arrows keep their place as the caption changes. */
  labelMinWidth?: number | string;
  labels?: Partial<PeriodStepperLabels>;
  sx?: SxProps<Theme>;
};

// A disabled step drops its link, so it can never navigate.
const stepLinkProps = ({href, onClick, disabled}: PeriodStep) =>
  href && !disabled ? {component: RouterLink, href, onClick} : {onClick};

type ArrowProps = {step: PeriodStep; title: string; icon: IconType};

const Arrow = ({step, title, icon}: ArrowProps) => {
  const button = (
    <IconButton
      size={'small'}
      aria-label={title}
      disabled={step.disabled}
      sx={{width: 32, height: 32}}
      {...stepLinkProps(step)}
    >
      <Icon icon={icon} width={18} />
    </IconButton>
  );
  // A tooltip needs an element that receives pointer events, which a disabled button does not.
  return step.disabled ? button : <Tooltip title={title}>{button}</Tooltip>;
};

/**
 * Steps through periods: previous, the period's label, next and an optional way back to the
 * current period. It knows nothing of months or weeks; the caller shifts the period and formats
 * its label.
 */
export const PeriodStepper = ({
  label,
  previous,
  next,
  current,
  labelMinWidth,
  labels,
  sx,
}: PeriodStepperProps) => {
  const text = {...DEFAULT_PERIOD_STEPPER_LABELS, ...labels};
  return (
    <Stack
      direction={'row'}
      spacing={0.5}
      sx={[{alignItems: 'center'}, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Arrow step={previous} title={text.previous} icon={IconType.ChevronLeft} />
      {typeof label === 'string' || typeof label === 'number' ? (
        <Typography
          variant={'subtitle1'}
          component={'p'}
          sx={{minWidth: labelMinWidth, textAlign: 'center'}}
        >
          {label}
        </Typography>
      ) : (
        <Stack
          direction={'row'}
          spacing={1}
          sx={{minWidth: labelMinWidth, alignItems: 'center', justifyContent: 'center'}}
        >
          {label}
        </Stack>
      )}
      <Arrow step={next} title={text.next} icon={IconType.ChevronRight} />
      {current && (
        <Button
          size={'small'}
          variant={'outlined'}
          disabled={current.disabled}
          startIcon={<Icon icon={IconType.CalendarMonth} width={18} />}
          sx={{ml: 1}}
          {...stepLinkProps(current)}
        >
          {text.current}
        </Button>
      )}
    </Stack>
  );
};
