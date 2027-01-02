/** Text of the stepper's controls. */
export type PeriodStepperLabels = {
  /** Tooltip and accessible name of the backward arrow. */
  previous: string;
  /** Tooltip and accessible name of the forward arrow. */
  next: string;
  /** Text of the button back to the current period. */
  current: string;
};

export const DEFAULT_PERIOD_STEPPER_LABELS: PeriodStepperLabels = {
  previous: 'Previous period',
  next: 'Next period',
  current: 'Current period',
};
