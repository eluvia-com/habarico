/**
 * Marker class applied to the header root when `dragHandle` is set, so a grid (e.g. the
 * `Dashboard` organism's react-grid-layout, via `dragConfig.handle`) can restrict dragging
 * to the panel header. Presentational only — the header does not implement dragging itself.
 */
export const PANEL_DRAG_HANDLE_CLASS = 'panel-drag-handle';

/** Class of the help icon, which keeps its own click in a header that toggles its panel. */
export const HELP_CLASS = 'PanelHeader-help';
