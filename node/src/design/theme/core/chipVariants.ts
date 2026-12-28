import type {} from '@mui/material/Chip';

declare module '@mui/material/Chip' {
  interface ChipPropsVariantOverrides {
    soft: true;
    text: true;
  }
}
