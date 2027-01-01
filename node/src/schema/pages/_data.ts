import fakeDataProvider from 'ra-data-fakerest';
import type {DataProvider} from 'react-admin';
import type {ServiceAuthProvider} from '@admin/providers/types';
import type {SchemaProvider, ServiceDataProvider} from '@schema/providers/types';
import type {
  ActionDescriptor,
  AnyActionDescriptor,
  BoxSchema,
  EndpointsSchema,
  EnumType,
  FieldSchema,
  FilterSchema,
  GlobalResourceActionSchema,
  GlobalResourceSchema,
  GlobalViewSchema,
  GridItemBoxParameters,
  HabRecord,
  LocalResourceSchema,
  MenuSchema,
  RecordMeta,
  ResourceActionSchema,
  ResourceReference,
  ServiceSchema,
  ServicesSchema,
  ViewActionParameters,
} from '@schema/types';
import type {AdminLanguage, FieldDescriptor, FilterDescriptor} from '@typing';

/**
 * Story-support fixtures + mock providers for the **schema-layer** page harness (HAB-687). This is
 * the schema-layer analogue of `admin/pages/_data.ts`: where the admin harness seeds a raw
 * `ra-data-fakerest` provider, this one additionally hand-authors the **backend schema** the schema
 * layer reads (`ServiceSchema` + per-resource `LocalResourceSchema`) so the whole admin UI can be
 * generated from a mock — no live backend.
 *
 * Deliberately self-contained: it shares nothing with `admin/pages` / `design/pages` (its own copy
 * of the property/owners domain, its own languages and providers). A little duplication keeps each
 * layer's "runs on its own" story independent.
 */

// ----------------------------------------------------------------------------
// Service identity — one mock backend service ("estates") with four resources.
// The react-admin resource name is `${service}/${resource}` (see useResourceElements), so routes
// are `/estates/properties`, `/estates/properties/1/show`, etc.
// ----------------------------------------------------------------------------

export const SERVICE_NAME = 'estates';
export const SERVICE_URL = 'https://mock.habarico.test/estates';

export const PROPERTIES_RESOURCE = `${SERVICE_NAME}/properties`;
export const OWNERS_RESOURCE = `${SERVICE_NAME}/owners`;
export const DOCUMENTS_RESOURCE = `${SERVICE_NAME}/documents`;
export const PAYMENTS_RESOURCE = `${SERVICE_NAME}/payments`;
// Photos back the property gallery box; not a menu resource (no `menu`), only referenced by url.
export const PHOTOS_RESOURCE = `${SERVICE_NAME}/photos`;

// The address a schema of this service gives one of its resources.
const referenceTo = (
  resource: string,
  parts: Partial<ResourceReference> = {}
): ResourceReference => {
  const [service, name] = resource.split('/');
  return {service, resource: name, ...parts};
};

const PROPERTIES_URL = `${SERVICE_URL}/properties/`;
const OWNERS_URL = `${SERVICE_URL}/owners/`;
const DOCUMENTS_URL = `${SERVICE_URL}/documents/`;
const PAYMENTS_URL = `${SERVICE_URL}/payments/`;
const PHOTOS_URL = `${SERVICE_URL}/photos/`;

// ----------------------------------------------------------------------------
// Languages — the harness offers English (primary) and Czech so the story can exercise the language
// switch. Two entries make SchemaAdmin render the language picker; switching locale refetches the
// service + record schemas *and* the data endpoints with the new `meta.locale`, and the locale-aware
// `mockSchemaProvider` / `decorate` below return Czech labels for `cs` (see `localizeSchema` /
// `LABELS_CS`) — so the per-record `meta.schema.actions` (row-action / detail-toolbar labels) follow
// the language too (HAB-782). React Admin's own built-in strings switch via the polyglot provider
// (`messages` ships both `cs` and `en`).
// ----------------------------------------------------------------------------

export const LANGUAGES: AdminLanguage[] = [
  {title: 'English', locale: 'en-GB'},
  {title: 'Čeština', locale: 'cs-CZ'},
];

// ----------------------------------------------------------------------------
// Domain fixtures — property-management flavour (own copy for parity with admin/design).
// ----------------------------------------------------------------------------

export type Owner = {
  id: number;
  first_name: string;
  surname: string;
  full_name: string;
  email: string;
  phone: string;
};

export type BuildingNumber = {number: string; kind: string};
export type Parcel = {parcel_number: string; parcel_area: number; parcel_type: string};
// HAB-837 coverage: item shape for the `equipment` choices array (`SchemaChoicesArrayBox`) — one
// row per `equipment_type` enum value, `note` is only meaningful for the free "Other" rows.
export type Equipment = {equipment_type: string; note?: string};

export type Property = {
  id: number;
  type: string;
  address: string;
  layout: string;
  area: number;
  owner_id: number;
  involvement: string;
  complete: boolean;
  active: boolean;
  residential: boolean;
  unit_number: string;
  floor_number: number;
  floor_count: number;
  barrier_free: boolean;
  heating: string;
  note: string;
  cadastral_area: string;
  gps_lat: number;
  gps_lng: number;
  // Nested object — backs the `object` detail box (Contact tab). Injected in the mock data seed
  // (see createMockDataProviderFactory) rather than hand-written on every fixture, hence optional.
  contact?: {email: string; phone: string};
  // Backs the "Bank account" simple box on the Owners tab. Injected in the mock data seed too.
  bank_account?: string;
  building_numbers: BuildingNumber[];
  parcels: Parcel[];
  equipment: Equipment[];
};

export const OWNERS: Owner[] = [
  {
    id: 1,
    first_name: 'George',
    surname: 'Dawson',
    full_name: 'George Dawson',
    email: 'george.dawson@example.com',
    phone: '+44 20 7946 0122',
  },
  {
    id: 2,
    first_name: 'Eve',
    surname: 'Vaughan',
    full_name: 'Eve Vaughan',
    email: 'eve.v@example.com',
    phone: '+44 20 7946 0344',
  },
  {
    id: 3,
    first_name: 'Grace',
    surname: 'Bennett',
    full_name: 'Grace Bennett',
    email: 'grace.b@example.com',
    phone: '+44 20 7946 0566',
  },
  {
    id: 4,
    first_name: 'John',
    surname: 'Marsh',
    full_name: 'Dr John Marsh',
    email: 'john.marsh@example.com',
    phone: '+44 20 7946 0788',
  },
  {
    id: 5,
    first_name: 'Michael',
    surname: 'Burns',
    full_name: 'Michael Burns',
    email: 'm.burns@example.com',
    phone: '+44 20 7946 0900',
  },
  {
    id: 6,
    first_name: 'Penny',
    surname: 'Newman',
    full_name: 'Penny Newman',
    email: 'penny.n@example.com',
    phone: '+44 20 7946 0131',
  },
];

export const PROPERTIES: Property[] = [
  {
    id: 1,
    type: 'Flat',
    address: 'Flat 13, 57 Kingsway, London – Holborn',
    layout: '2 bed',
    area: 52,
    owner_id: 1,
    involvement: 'Letting and management',
    complete: true,
    active: true,
    residential: true,
    unit_number: '57/13',
    floor_number: 3,
    floor_count: 6,
    barrier_free: false,
    heating: 'District',
    note: '',
    cadastral_area: 'Holborn',
    gps_lat: 51.5172,
    gps_lng: -0.1197,
    building_numbers: [
      {number: '57', kind: 'Street'},
      {number: '13', kind: 'Unit'},
    ],
    parcels: [
      {parcel_number: '1234/5', parcel_area: 210, parcel_type: 'Built-up area'},
      {parcel_number: '1234/6', parcel_area: 80, parcel_type: 'Garden'},
    ],
    equipment: [
      {equipment_type: 'Air conditioning'},
      {equipment_type: 'Lift'},
      {equipment_type: 'Other', note: 'Cellar'},
    ],
  },
  {
    id: 2,
    type: 'House',
    address: 'Rose Cottage, 84 Church Lane, Chipping Norton',
    layout: '4 bed',
    area: 180,
    owner_id: 2,
    involvement: 'Letting and management',
    complete: true,
    active: true,
    residential: true,
    unit_number: '84',
    floor_number: 1,
    floor_count: 2,
    barrier_free: false,
    heating: 'Central',
    note: '',
    cadastral_area: 'Chipping Norton',
    gps_lat: 51.9417,
    gps_lng: -1.5453,
    building_numbers: [{number: '84', kind: 'Street'}],
    parcels: [
      {parcel_number: '452', parcel_area: 320, parcel_type: 'Built-up area'},
      {parcel_number: '453', parcel_area: 900, parcel_type: 'Garden'},
    ],
    equipment: [{equipment_type: 'Alarm'}, {equipment_type: 'Pool'}],
  },
  {
    id: 3,
    type: 'Flat',
    address: 'Flat 13, 26 Baker Street, London – Marylebone',
    layout: '1 bed',
    area: 48,
    owner_id: 3,
    involvement: 'Management',
    complete: false,
    active: true,
    residential: true,
    unit_number: '26/13',
    floor_number: 2,
    floor_count: 5,
    barrier_free: false,
    heating: 'District',
    note: 'Profile incomplete.',
    cadastral_area: 'Holborn',
    gps_lat: 51.5206,
    gps_lng: -0.1569,
    building_numbers: [
      {number: '26', kind: 'Street'},
      {number: '13', kind: 'Unit'},
    ],
    parcels: [{parcel_number: '2100/3', parcel_area: 150, parcel_type: 'Built-up area'}],
    equipment: [],
  },
  {
    id: 4,
    type: 'Flat',
    address: 'Flat 11, 30 Gloucester Place, London – Marylebone',
    layout: '2 bed',
    area: 55,
    owner_id: 4,
    involvement: 'Letting and management',
    complete: true,
    active: true,
    residential: true,
    unit_number: '30/11',
    floor_number: 4,
    floor_count: 8,
    barrier_free: true,
    heating: 'District',
    note: '',
    cadastral_area: 'Holborn',
    gps_lat: 51.5194,
    gps_lng: -0.159,
    building_numbers: [{number: '30', kind: 'Street'}],
    parcels: [{parcel_number: '3010/1', parcel_area: 180, parcel_type: 'Built-up area'}],
    equipment: [],
  },
  {
    id: 5,
    type: 'Land',
    address: '21 Station Road, Epping',
    layout: '—',
    area: 640,
    owner_id: 5,
    involvement: 'Management',
    complete: true,
    active: false,
    residential: false,
    unit_number: '21',
    floor_number: 0,
    floor_count: 0,
    barrier_free: false,
    heating: 'None',
    note: 'Inactive.',
    cadastral_area: 'Epping',
    gps_lat: 51.6994,
    gps_lng: 0.112,
    building_numbers: [],
    parcels: [{parcel_number: '2125/27', parcel_area: 640, parcel_type: 'Arable land'}],
    equipment: [],
  },
  {
    id: 6,
    type: 'Flat',
    address: 'Flat 28, 71 Victoria Road, Bristol – Redland',
    layout: '1 bed',
    area: 38,
    owner_id: 6,
    involvement: 'Letting and management',
    complete: true,
    active: true,
    residential: true,
    unit_number: '71/28',
    floor_number: 1,
    floor_count: 4,
    barrier_free: false,
    heating: 'Local',
    note: '',
    cadastral_area: 'Redland',
    gps_lat: 51.47,
    gps_lng: -2.605,
    building_numbers: [
      {number: '71', kind: 'Street'},
      {number: '28', kind: 'Unit'},
    ],
    parcels: [{parcel_number: '820/4', parcel_area: 120, parcel_type: 'Built-up area'}],
    equipment: [],
  },
  {
    id: 7,
    type: 'Apartment',
    address: 'Flat 7, 21 Albert Embankment, London – Lambeth',
    layout: '2 bed',
    area: 76,
    owner_id: 4,
    involvement: 'Letting and management',
    complete: false,
    active: true,
    residential: true,
    unit_number: '21/7',
    floor_number: 5,
    floor_count: 6,
    barrier_free: true,
    heating: 'District',
    note: '',
    cadastral_area: 'Lambeth',
    gps_lat: 51.493,
    gps_lng: -0.122,
    building_numbers: [
      {number: '21', kind: 'Street'},
      {number: '7', kind: 'Unit'},
    ],
    parcels: [{parcel_number: '3300/2', parcel_area: 200, parcel_type: 'Built-up area'}],
    equipment: [],
  },
  {
    id: 8,
    type: 'Flat',
    address: 'Flat 2, 56 High Street, Oxford – Central',
    layout: '1 bed',
    area: 46,
    owner_id: 5,
    involvement: 'Letting and management',
    complete: true,
    active: true,
    residential: true,
    unit_number: '56/2',
    floor_number: 2,
    floor_count: 7,
    barrier_free: false,
    heating: 'District',
    note: '',
    cadastral_area: 'Central',
    gps_lat: 51.752,
    gps_lng: -1.2577,
    building_numbers: [
      {number: '56', kind: 'Street'},
      {number: '2', kind: 'Unit'},
    ],
    parcels: [{parcel_number: '900/1', parcel_area: 160, parcel_type: 'Built-up area'}],
    equipment: [],
  },
];

// Enums for the property building-number / parcel array item fields.
export const BUILDING_NUMBER_KINDS = ['Street', 'Unit', 'Registration'];
export const PARCEL_TYPES = ['Built-up area', 'Garden', 'Other area', 'Arable land'];
// HAB-837 coverage: `equipment`'s enum. 'Other' is excluded from the fixed checklist via the box's
// `array.listed.otherValues`, so it only exercises the free "other row" path.
export const EQUIPMENT_TYPES = ['Alarm', 'Air conditioning', 'Pool', 'Lift', 'Other'];

// ----------------------------------------------------------------------------
// Photos domain — images shown in the property gallery box (related by property_id).
// The gallery reads `image.url`; SVG data URIs render offline (no network in stories).
// ----------------------------------------------------------------------------

export type Photo = {
  id: number;
  property_id: number;
  image: {url: string; filename: string};
  caption: string;
};

const photoImage = (label: string, color: string): {url: string; filename: string} => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'><rect width='100%' height='100%' fill='${color}'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='44' fill='white'>${label}</text></svg>`;
  return {url: `data:image/svg+xml,${encodeURIComponent(svg)}`, filename: `${label}.svg`};
};

export const PHOTOS: Photo[] = [
  {id: 1, property_id: 1, image: photoImage('Living room', '#2f6f6f'), caption: 'Living room'},
  {id: 2, property_id: 1, image: photoImage('Kitchen', '#3f7fae'), caption: 'Kitchen'},
  {id: 3, property_id: 1, image: photoImage('Bedroom', '#8a5fae'), caption: 'Bedroom'},
  {id: 4, property_id: 2, image: photoImage('Facade', '#ae6f3f'), caption: 'Facade'},
  {id: 5, property_id: 2, image: photoImage('Garden', '#4f9f5f'), caption: 'Garden'},
  {id: 6, property_id: 3, image: photoImage('Room', '#6f6f8a'), caption: 'View into the room'},
  {id: 7, property_id: 4, image: photoImage('Balcony', '#9f7f4f'), caption: 'Balcony'},
];

export const PROPERTY_TYPES = ['Flat', 'House', 'Apartment', 'Land'];
export const INVOLVEMENTS = ['Letting and management', 'Management', 'Letting'];
export const HEATING_OPTIONS = ['District', 'Central', 'Local', 'None'];
export const PROPERTY_LAYOUTS = ['Studio', '1 bed', '2 bed', '3 bed', '4 bed', '—'];
export const REPORT_REASONS = ['Damage', 'Complaint', 'Maintenance', 'Other'];

// ----------------------------------------------------------------------------
// Documents domain — each document belongs to a property.
// ----------------------------------------------------------------------------

export type Document = {
  id: number;
  title: string;
  category: string;
  property_id: number;
  issued_on: string;
  valid_until: string;
  amount: number;
  signed: boolean;
  note: string;
};

export const DOCUMENT_CATEGORIES = [
  'Lease agreement',
  'Invoice',
  'Handover report',
  'Inspection report',
  'Other',
];

export const DOCUMENTS: Document[] = [
  {
    id: 1,
    title: 'Lease agreement – 57 Kingsway, Flat 13',
    category: 'Lease agreement',
    property_id: 1,
    issued_on: '2024-01-15',
    valid_until: '2026-01-14',
    amount: 15000,
    signed: true,
    note: '',
  },
  {
    id: 2,
    title: 'Management invoice 01/2025',
    category: 'Invoice',
    property_id: 1,
    issued_on: '2025-01-31',
    valid_until: '2025-02-14',
    amount: 2500,
    signed: true,
    note: '',
  },
  {
    id: 3,
    title: 'Handover report – 84 Church Lane',
    category: 'Handover report',
    property_id: 2,
    issued_on: '2023-09-01',
    valid_until: '',
    amount: 0,
    signed: true,
    note: 'Handed over to the owner.',
  },
  {
    id: 4,
    title: 'Electrical inspection report',
    category: 'Inspection report',
    property_id: 4,
    issued_on: '2024-06-10',
    valid_until: '2028-06-09',
    amount: 3200,
    signed: true,
    note: '',
  },
  {
    id: 5,
    title: 'Lease agreement – 71 Victoria Road, Flat 28',
    category: 'Lease agreement',
    property_id: 6,
    issued_on: '2024-03-01',
    valid_until: '2025-02-28',
    amount: 12000,
    signed: true,
    note: '',
  },
  {
    id: 6,
    title: 'Repair invoice',
    category: 'Invoice',
    property_id: 3,
    issued_on: '2025-02-20',
    valid_until: '2025-03-06',
    amount: 8400,
    signed: false,
    note: 'Awaiting approval.',
  },
  {
    id: 7,
    title: 'Gas inspection report',
    category: 'Inspection report',
    property_id: 7,
    issued_on: '2024-11-05',
    valid_until: '2027-11-04',
    amount: 2100,
    signed: true,
    note: '',
  },
  {
    id: 8,
    title: 'Lease agreement – 56 High Street, Flat 2',
    category: 'Lease agreement',
    property_id: 8,
    issued_on: '2024-07-01',
    valid_until: '2026-06-30',
    amount: 13500,
    signed: true,
    note: '',
  },
];

// ----------------------------------------------------------------------------
// Payments domain — each payment ties a property to an owner.
// ----------------------------------------------------------------------------

export type Payment = {
  id: number;
  property_id: number;
  owner_id: number;
  variable_symbol: string;
  amount: number;
  direction: string;
  status: string;
  method: string;
  due_date: string;
  paid_on: string;
  note: string;
};

export const PAYMENT_DIRECTIONS = ['Income', 'Expense'];
export const PAYMENT_STATUSES = ['Paid', 'Pending', 'Overdue', 'Cancelled'];
export const PAYMENT_METHODS = ['Bank transfer', 'Cash', 'Card', 'Direct debit'];

export const PAYMENTS: Payment[] = [
  {
    id: 1,
    property_id: 1,
    owner_id: 1,
    variable_symbol: '2025001',
    amount: 15000,
    direction: 'Income',
    status: 'Paid',
    method: 'Bank transfer',
    due_date: '2025-01-10',
    paid_on: '2025-01-08',
    note: '',
  },
  {
    id: 2,
    property_id: 2,
    owner_id: 2,
    variable_symbol: '2025002',
    amount: 22000,
    direction: 'Income',
    status: 'Paid',
    method: 'Bank transfer',
    due_date: '2025-01-10',
    paid_on: '2025-01-09',
    note: '',
  },
  {
    id: 3,
    property_id: 3,
    owner_id: 3,
    variable_symbol: '2025003',
    amount: 11500,
    direction: 'Income',
    status: 'Overdue',
    method: 'Bank transfer',
    due_date: '2025-01-10',
    paid_on: '',
    note: 'Reminder sent.',
  },
  {
    id: 4,
    property_id: 4,
    owner_id: 4,
    variable_symbol: '2025004',
    amount: 18000,
    direction: 'Income',
    status: 'Pending',
    method: 'Direct debit',
    due_date: '2025-02-10',
    paid_on: '',
    note: '',
  },
  {
    id: 5,
    property_id: 1,
    owner_id: 1,
    variable_symbol: '2025005',
    amount: 2500,
    direction: 'Expense',
    status: 'Paid',
    method: 'Card',
    due_date: '2025-02-01',
    paid_on: '2025-02-01',
    note: 'Lift servicing.',
  },
  {
    id: 6,
    property_id: 6,
    owner_id: 6,
    variable_symbol: '2025006',
    amount: 12000,
    direction: 'Income',
    status: 'Paid',
    method: 'Bank transfer',
    due_date: '2025-01-15',
    paid_on: '2025-01-14',
    note: '',
  },
  {
    id: 7,
    property_id: 5,
    owner_id: 5,
    variable_symbol: '2025007',
    amount: 8400,
    direction: 'Expense',
    status: 'Cancelled',
    method: 'Bank transfer',
    due_date: '2025-02-05',
    paid_on: '',
    note: 'Incorrect invoice.',
  },
  {
    id: 8,
    property_id: 7,
    owner_id: 4,
    variable_symbol: '2025008',
    amount: 21000,
    direction: 'Income',
    status: 'Pending',
    method: 'Bank transfer',
    due_date: '2025-03-10',
    paid_on: '',
    note: '',
  },
];

// ----------------------------------------------------------------------------
// Schema authoring helpers
// ----------------------------------------------------------------------------

const asEnum = (values: readonly string[]): EnumType =>
  values.map((value) => ({value, label: value}));

// Colour a plain choices enum by value, so status-like fields render coloured chips.
const withColors = (
  values: readonly string[],
  colors: Record<string, EnumType[number]['color']>
): EnumType =>
  values.map((value) => ({value, label: value, ...(colors[value] ? {color: colors[value]} : {})}));

// Choices enums for payment status / direction, coloured so the datagrid shows meaningful chips.
const PAYMENT_STATUS_ENUM: EnumType = withColors(PAYMENT_STATUSES, {
  Paid: 'success',
  Pending: 'warning',
  Overdue: 'error',
  Cancelled: 'secondary',
});
const PAYMENT_DIRECTION_ENUM: EnumType = withColors(PAYMENT_DIRECTIONS, {
  Income: 'success',
  Expense: 'error',
});

// A field descriptor references a field by name; its label/format come from the method field schema.
const fd = (name: string, extra: Partial<FieldDescriptor> = {}): FieldDescriptor => ({
  type: 'field',
  name,
  ...extra,
});

// ----------------------------------------------------------------------------
// Row actions — the standard detail / edit / delete actions offered on a list row.
//
// All three render as row-action buttons (showInList). `show` (eye) is *also* what a row click
// resolves to — the datagrid's default row activation navigates to `show ?? edit` (see
// `resolveRowAction`) — so the detail has two entry points: the eye button and the row click.
// `edit` (view) and `delete` (resource) are the pencil / trash buttons. These land on each record's
// `meta.schema.actions` (via `decorate`) — that's what the list reads.
// ----------------------------------------------------------------------------

// A view action's `view` params for a plain redirect. Deliberately WITHOUT `choices`: an empty
// `choices: []` is still truthy, which makes SchemaViewButton render a (choice-less, invisible)
// split button instead of a normal one — so the row button would silently disappear. `choices` is
// typed as required on `ViewActionParameters`, hence the cast.
const redirectView = (viewName: string): ViewActionParameters =>
  ({name: viewName, mode: 'redirect', parameters: {}}) as ViewActionParameters;

// A redirect to a routed *action* view (`/:id/a/<action>`). Unlike a reserved view (which routes by
// type alone), an action view routes by its `actionName`, so the button needs it in `reference` to
// build the `/a/<action>` path — otherwise it navigates to `/a/undefined` and matches nothing.
const redirectActionView = (
  viewName: string,
  resource: string,
  actionName: string
): ViewActionParameters =>
  ({
    name: viewName,
    mode: 'redirect',
    parameters: {},
    reference: referenceTo(resource, {actionName}),
  }) as ViewActionParameters;

// Same, but opens the target view in a dialog instead of navigating to its own page. `dialogWidth`
// caps the dialog: a MUI breakpoint (`xs`/`sm`/`md`/`lg`/`xl`) or any CSS width (e.g. `'480px'`);
// when omitted the trigger defaults to `xl`.
const dialogView = (viewName: string, dialogWidth?: string): ViewActionParameters =>
  ({
    name: viewName,
    mode: 'dialog',
    parameters: {},
    ...(dialogWidth ? {dialogWidth} : {}),
  }) as ViewActionParameters;

// Same, but docks the target view into the list's side panel beside the table (a record preview)
// instead of navigating or opening a dialog — the `single_click_action` pattern from `openapi.yaml`
// (`view.mode: sidepanel`).
const sidepanelView = (viewName: string): ViewActionParameters =>
  ({name: viewName, mode: 'sidepanel', parameters: {}}) as ViewActionParameters;

const RECORD_ACTIONS: ResourceActionSchema[] = [
  {
    name: 'show',
    type: 'view',
    isDetail: true,
    // Rendered as an explicit eye button *and* what a row click resolves to (two ways to the detail).
    showInList: true,
    showInDetail: false,
    label: 'Detail',
    icon: 'Visibility',
    view: redirectView('show'),
  },
  {
    name: 'edit',
    type: 'view',
    isDetail: true,
    // Row-action button on the list *and* a global toolbar action on the record detail.
    showInList: true,
    showInDetail: true,
    label: 'Edit',
    icon: 'Edit',
    view: redirectView('edit'),
  },
  {
    name: 'delete',
    type: 'resource',
    isDetail: true,
    // Row-action button on the list *and* a global toolbar action on the record detail.
    showInList: true,
    showInDetail: true,
    label: 'Delete',
    icon: 'Delete',
    color: 'error',
    resource: {endpoint: {method: 'delete'}, data: {}},
    confirmDialog: {
      title: 'Delete record',
      message: 'Are you sure you want to delete this record? This action cannot be undone.',
    },
  },
];

// The GlobalResourceActionSchema mirror declared on the resource (the ServiceSchema `actions`).
const toBaseActions = (actions: ResourceActionSchema[]): GlobalResourceActionSchema[] =>
  actions.map(({name, type, isDetail, showInList, showInDetail}) => ({
    name,
    type,
    isDetail,
    showInList,
    showInDetail,
  }));

const BASE_ACTIONS: GlobalResourceActionSchema[] = toBaseActions(RECORD_ACTIONS);

// Property-only preview action. A pure row-click target (no rendered button — `showInList` /
// `showInDetail` false): it opens the compact `preview` show view docked in the list side panel
// (`view.mode: sidepanel`). Wired as the property list's `singleClickAction` so a single row click
// shows quick info, while a double click keeps the default `show` redirect to the full detail page.
const PROPERTY_PREVIEW_ACTION: ResourceActionSchema = {
  name: 'preview',
  type: 'view',
  isDetail: true,
  showInList: false,
  showInDetail: false,
  label: 'Preview',
  icon: 'Visibility',
  view: sidepanelView('preview'),
};

// Property-only custom action ("report an issue"): a detail-toolbar button that opens the `report`
// action view (reason + note form) in a dialog. `type: 'view'` targeting the action-type `report`
// view in `dialog` mode; detail-only (no per-row list button). Scoped to the property resource.
const PROPERTY_REPORT_ACTION: ResourceActionSchema = {
  name: 'report',
  type: 'view',
  isDetail: true,
  showInList: false,
  showInDetail: true,
  label: 'Report an issue',
  icon: 'ReportProblem',
  view: dialogView('report', 'sm'),
};

// Properties carry the shared record actions (with `report` slotted between edit and delete on the
// detail toolbar, and `show` opened in a dialog instead of the shared redirect) plus the preview
// click target. Owners keep the plain `RECORD_ACTIONS` (no report / preview view), so both stay
// scoped to the property resource.
const PROPERTY_RECORD_ACTIONS: ResourceActionSchema[] = [
  ...RECORD_ACTIONS.flatMap((action) => {
    if (action.name === 'show') return [{...action, view: dialogView('show')}];
    if (action.name === 'delete') return [PROPERTY_REPORT_ACTION, action];
    return [action];
  }),
  PROPERTY_PREVIEW_ACTION,
];
const PROPERTY_BASE_ACTIONS: GlobalResourceActionSchema[] = toBaseActions(PROPERTY_RECORD_ACTIONS);

// A single Create action, set explicitly on list toolbars / list-box headers (rather than letting
// them auto-generate from the resource actions) so they show *only* Create — the per-row detail /
// edit / delete actions stay on the rows and never leak into a toolbar. A list-level `view` action
// (isDetail: false) opening the `create` view.
const CREATE_ACTIONS: ActionDescriptor[] = [
  {
    name: 'create',
    label: 'Create',
    icon: 'Add',
    action: {type: 'view', isDetail: false, view: redirectView('create')},
  },
];

// Owner variants: Create and Edit open in a dialog instead of on their own page (detail / delete
// keep the shared behaviour). Used for the owners resource everywhere — list rows, list toolbar,
// the property detail's owners list box, and the owner detail toolbar.
const OWNER_RECORD_ACTIONS: ResourceActionSchema[] = RECORD_ACTIONS.map((action) =>
  action.name === 'edit' ? {...action, view: dialogView('edit')} : action
);

const OWNER_CREATE_ACTIONS: ActionDescriptor[] = [
  {
    ...CREATE_ACTIONS[0],
    action: {type: 'view', isDetail: false, view: dialogView('create')},
  },
];

// The property detail's Owners list box offers Create *and* a "link existing owner" action — the
// latter opens a small dialog (`link_owner` action view) with an owner autocomplete
// (SchemaReferenceInput) to pair an already-existing owner to the property.
const OWNER_LIST_BOX_ACTIONS: ActionDescriptor[] = [
  ...OWNER_CREATE_ACTIONS,
  {
    name: 'link_owner',
    label: 'Link an existing owner',
    icon: 'Link',
    action: {type: 'view', isDetail: false, view: dialogView('link_owner', 'sm')},
  },
];

// ----------------------------------------------------------------------------
// Properties — field, filter, box and view schemas
// ----------------------------------------------------------------------------

// The full property field set. Shared by every method endpoint (get/post/put) — the *views* pick
// which fields to show through their boxes, so the method only has to *contain* every referenced
// field. `reason` is an action-only form field (not on the record).
const PROPERTY_FIELDS: FieldSchema[] = [
  {name: 'id', type: 'integer', label: 'ID', readOnly: true, sortable: true},
  {
    name: 'address',
    type: 'string',
    format: 'text',
    label: 'Address',
    required: true,
    sortable: true,
  },
  {
    name: 'type',
    type: 'string',
    format: 'choices',
    label: 'Type',
    enum: asEnum(PROPERTY_TYPES),
    sortable: true,
  },
  {
    name: 'layout',
    type: 'string',
    format: 'choices',
    label: 'Layout',
    enum: asEnum(PROPERTY_LAYOUTS),
  },
  {name: 'area', type: 'integer', label: 'Area (m²)', sortable: true},
  {
    name: 'owner_id',
    type: 'integer',
    format: 'relation',
    reference: referenceTo(OWNERS_RESOURCE),
    label: 'Owner',
  },
  {
    name: 'involvement',
    type: 'string',
    format: 'choices',
    label: 'Service type',
    enum: asEnum(INVOLVEMENTS),
  },
  {
    name: 'heating',
    type: 'string',
    format: 'choices',
    label: 'Heating',
    enum: asEnum(HEATING_OPTIONS),
  },
  {name: 'unit_number', type: 'string', format: 'text', label: 'Unit number'},
  {name: 'floor_number', type: 'integer', label: 'Floor'},
  {name: 'floor_count', type: 'integer', label: 'Floor count'},
  {name: 'residential', type: 'boolean', label: 'Residential'},
  {name: 'barrier_free', type: 'boolean', label: 'Step-free access'},
  {name: 'complete', type: 'boolean', label: 'Profile complete'},
  {name: 'active', type: 'boolean', label: 'Active'},
  {name: 'note', type: 'string', format: 'text', label: 'Note'},
  {name: 'bank_account', type: 'string', format: 'text', label: 'Bank account'},
  // location:
  {name: 'cadastral_area', type: 'string', format: 'text', label: 'Land registry district'},
  {
    name: 'gps_lat',
    type: 'number',
    format: 'decimal',
    label: 'GPS latitude',
    options: {number: {maximumFractionDigits: 5}},
  },
  {
    name: 'gps_lng',
    type: 'number',
    format: 'decimal',
    label: 'GPS longitude',
    options: {number: {maximumFractionDigits: 5}},
  },
  // nested object field (its sub-fields back the `object` detail box — Contact tab):
  {
    name: 'contact',
    type: 'object',
    label: 'Contact details',
    properties: [
      {name: 'email', type: 'string', format: 'email', label: 'Email'},
      {name: 'phone', type: 'string', format: 'phone', label: 'Phone'},
    ],
  },
  // array fields (each item is an object with its own sub-fields):
  {
    name: 'building_numbers',
    type: 'array',
    label: 'Additional building numbers',
    items: {
      type: 'object',
      properties: [
        {name: 'number', type: 'string', format: 'text', label: 'Number'},
        {
          name: 'kind',
          type: 'string',
          format: 'choices',
          label: 'Number type',
          enum: asEnum(BUILDING_NUMBER_KINDS),
        },
      ],
    },
  },
  {
    name: 'parcels',
    type: 'array',
    label: 'Parcels',
    items: {
      type: 'object',
      properties: [
        {name: 'parcel_number', type: 'string', format: 'text', label: 'Parcel number'},
        {name: 'parcel_area', type: 'integer', label: 'Plot area (m²)'},
        {
          name: 'parcel_type',
          type: 'string',
          format: 'choices',
          label: 'Land type',
          enum: asEnum(PARCEL_TYPES),
        },
      ],
    },
  },
  // HAB-837 coverage: backs the `SchemaChoicesArrayBox` (checklist of `equipment_type` enum values,
  // each togglable via a checkbox — plus free "other" rows for 'Other', see the box definition).
  {
    name: 'equipment',
    type: 'array',
    label: 'Equipment',
    items: {
      type: 'object',
      properties: [
        {
          name: 'equipment_type',
          type: 'string',
          format: 'choices',
          label: 'Equipment',
          enum: asEnum(EQUIPMENT_TYPES),
        },
        {name: 'note', type: 'string', format: 'text', label: 'Note'},
      ],
    },
  },
  // action-only:
  {
    name: 'reason',
    type: 'string',
    format: 'choices',
    label: 'Reason',
    enum: asEnum(REPORT_REASONS),
    required: true,
  },
];

const PROPERTY_FILTERS: FilterSchema[] = [
  {name: 'q', type: 'string', format: 'search', label: 'Search'},
  {name: 'type', type: 'string', format: 'choices', label: 'Type', enum: asEnum(PROPERTY_TYPES)},
  {name: 'active', type: 'boolean', label: 'Active'},
];

const PROPERTY_LIST_COLUMNS: FieldDescriptor[] = [
  fd('address', {sortable: true}),
  fd('type', {sortable: true, format: 'choices', enum: asEnum(PROPERTY_TYPES)}),
  fd('layout'),
  fd('area', {sortable: true}),
  fd('owner_id', {format: 'relation', reference: referenceTo(OWNERS_RESOURCE)}),
  fd('involvement'),
  fd('active'),
];

const PROPERTY_LIST_FILTERS: FilterDescriptor[] = [
  {name: 'q', isAlwaysOn: true},
  {name: 'type', isAlwaysOn: true},
  {name: 'active'},
];

// Grid-item spans: `HALF` = two boxes per row on md+, `FULL` = one box across the whole row.
// The parent grid box is a 12-column grid (PanelGridContext default), so 6 = half, 12 = full.
const HALF: GridItemBoxParameters = {xs: 12, sm: 12, md: 6, lg: 6, xl: 6};
const FULL: GridItemBoxParameters = {xs: 12, sm: 12, md: 12, lg: 12, xl: 12};

// Shared detail layout, wrapped in a tab box (show renders read-only, edit renders inputs — the view
// type decides). Tab 1 "Address and parcels" is a grid box whose cells carry their own column width in
// `gridItem` (6/12 → two-per-row, 12/12 → full row). The width is a placement rather than a box type
// (HAB-963), so a cell is simply the box that draws the card: Photos is the gallery box itself,
// Additional building numbers / Parcels / Equipment are array boxes, Location / Note are card boxes holding
// fields. Each card is then the direct child of its grid item and stretches to the height of the
// row — a wrapper around it would be the thing that stretches instead, leaving the card inside at
// the height of its content.
// Tab 2 "Owners" is a single list box.
//
// Tabs 3-5 are HAB-687 box-layout coverage (see the comment inside `boxes`): "Contact" (object box),
// "Advanced" (a grid of placed cards — a collapsible card holding fields + a wrapper field and a
// nested collapsible box) and "Documents" (a nested-fill-height list) — so these box types and the
// tricky compositions the redesign touches are visually verifiable in both show and edit views. The
// `wizard` box lives on the create view (see PROPERTY_CREATE_BOX), where a stepper actually makes
// sense, not on a detail tab.
const PROPERTY_DETAIL_BOX: BoxSchema = {
  name: 'detail',
  type: 'tab',
  readOnly: false,
  tab: {showToolbarNavigation: false},
  boxes: [
    {
      name: 'address',
      type: 'grid',
      label: 'Address and parcels',
      card: false,
      readOnly: false,
      boxes: [
        // Half-width gallery card sitting straight in the grid — the cell and the card are one box.
        {
          name: 'photos',
          type: 'gallery',
          label: 'Photos',
          card: true,
          readOnly: true,
          gridItem: HALF,
          gallery: {
            reference: referenceTo(PHOTOS_RESOURCE),
            target: 'property_id',
            imageField: 'image',
          },
          // Header toolbar action → navigates to the "Photo management" subpage
          // (`/…/properties/:id/a/manage_photos`), a detail-scoped routed action view.
          toolbarActions: [
            {
              name: 'manage_photos',
              label: 'Manage photos',
              icon: 'PhotoLibrary',
              action: {
                type: 'view',
                isDetail: true,
                view: redirectActionView('manage_photos', PROPERTIES_RESOURCE, 'manage_photos'),
              },
            },
          ],
        },
        // Half-width card holding fields directly — a plain box with a placement.
        {
          name: 'location',
          type: 'simple',
          label: 'Location',
          card: true,
          readOnly: false,
          gridItem: HALF,
          boxes: [fd('address'), fd('cadastral_area'), fd('gps_lat'), fd('gps_lng')],
        },
        {
          name: 'note',
          type: 'simple',
          label: 'Note',
          card: true,
          readOnly: false,
          gridItem: HALF,
          boxes: [fd('note')],
        },
        // Half-width array card.
        {
          name: 'building_numbers',
          type: 'array',
          label: 'Additional building numbers',
          card: true,
          readOnly: false,
          gridItem: HALF,
          // Non-inline array (contrast with the inline `parcels` datagrid below): each row renders
          // as a headerless nested panel holding a PropertyList of the row's attributes.
          array: {target: 'building_numbers'},
          boxes: [fd('number'), fd('kind')],
        },
        // Full-width parcels array card.
        {
          name: 'parcels',
          type: 'array',
          label: 'Parcels',
          card: true,
          readOnly: false,
          gridItem: FULL,
          array: {target: 'parcels', inline: true},
          boxes: [fd('parcel_number'), fd('parcel_area'), fd('parcel_type')],
        },
        // Full-width equipment checklist — HAB-837 coverage:
        // `SchemaChoicesArrayBox` (checkbox-per-enum-value rows, plus a free "Other" row via
        // `otherValues`), the box type HAB-837 fixed row/checkbox alignment for.
        {
          name: 'equipment',
          type: 'array',
          label: 'Equipment',
          card: true,
          readOnly: false,
          gridItem: FULL,
          array: {
            target: 'equipment',
            inline: true,
            listed: {fieldName: 'equipment_type', otherValues: ['Other']},
          },
          // `note`'s `helpText` is deliberate regression coverage: a React Admin input with
          // visible helper text renders taller than its row siblings, which is what first
          // exposed the checkbox column floating above center instead of centering against the
          // row's real control height (fixed via `FormTableColumn.align: 'center'`).
          boxes: [fd('equipment_type'), fd('note', {helpText: 'Optional extra description'})],
        },
      ],
    },
    // A card-less wrapper stacking two boxes — exercises a list box *with* a label ("Owners")
    // alongside a plain simple box ("Bank account"); contrast with the label-less list box on the
    // Documents tab below.
    {
      name: 'owners_tab',
      type: 'simple',
      label: 'Owners',
      card: false,
      readOnly: true,
      boxes: [
        // HAB-833 coverage: a relation field with `targetSource` (`owner_id__full_name` resolves to
        // the `owner_id` relation with `targetSource: 'full_name'`), rendered directly in a Show/Edit
        // box — i.e. through `SchemaPropertyItem`, *outside* a datagrid — must show a single label
        // ("Owner name"), not the field's own duplicated one.
        {
          name: 'owner_name_box',
          type: 'simple',
          label: 'Owner',
          card: true,
          readOnly: false,
          boxes: [fd('owner_id__full_name', {label: 'Owner name'})],
        },
        {
          name: 'bank_account_box',
          type: 'simple',
          label: 'Bank account',
          card: true,
          readOnly: false,
          boxes: [fd('bank_account')],
        },
        {
          name: 'owners',
          type: 'list',
          // A list box *with* a label → renders inside a Panel titled "Owners" (it is nested here,
          // not a direct tab child, so its label is not suppressed).
          label: 'Owners',
          card: true,
          readOnly: true,
          // `listActions` set explicitly (Create + "link existing owner") instead of the owner
          // collection defaults a backend would send.
          list: {reference: referenceTo(OWNERS_RESOURCE), listActions: OWNER_LIST_BOX_ACTIONS},
          boxes: [fd('full_name'), fd('email'), fd('phone')],
        },
      ],
    },
    // --- HAB-687 box-layout coverage tabs (exercise the box types / compositions the redesign
    // touches, so each migration step is visually verifiable against `next`). ---
    // `object` box — reads the nested `contact` object; editable in the edit view.
    {
      name: 'contact_tab',
      type: 'object',
      label: 'Contact',
      // Card so the email/phone object renders inside a Panel; the label stays for the tab title but
      // the panel is headerless (the tab renders the box with `label={false}`).
      card: true,
      readOnly: false,
      object: {target: 'contact'},
      boxes: [fd('email'), fd('phone')],
    },
    // A grid of two half-width cells exercising the tricky field compositions:
    //  - `flags`     — a card (collapsible open) holding plain boolean fields directly.
    //  - `technical` — a MIXED simple box: plain fields + a `wrapper` field (two inputs under one
    //                  label) + a nested collapsible (closed) box, as siblings.
    {
      name: 'advanced',
      type: 'grid',
      label: 'Advanced',
      card: false,
      readOnly: false,
      boxes: [
        {
          name: 'flags',
          type: 'simple',
          label: 'Flags',
          card: true,
          readOnly: false,
          collapsible: 'open',
          gridItem: HALF,
          boxes: [fd('residential'), fd('barrier_free'), fd('active'), fd('complete')],
        },
        {
          name: 'technical',
          type: 'simple',
          label: 'Technical parameters',
          card: true,
          readOnly: false,
          gridItem: HALF,
          boxes: [
            fd('heating'),
            // wrapper field — groups two inputs under a single label / outlined group.
            fd('gps', {
              label: 'GPS (lat / lng)',
              wrapper: {fields: [fd('gps_lat'), fd('gps_lng')]},
            }),
            // nested box among fields → makes `technical` a mixed field+box container.
            {
              name: 'floors',
              type: 'simple',
              label: 'Floors',
              card: true,
              readOnly: false,
              collapsible: 'closed',
              boxes: [fd('floor_number'), fd('floor_count')],
            },
          ],
        },
      ],
    },
    // Nested-fill-height composition — a card-less simple box wrapping a growing nested `list` box
    // (the outer box must fill height so the datagrid reaches the bottom).
    {
      name: 'documents_tab',
      type: 'simple',
      label: 'Documents',
      card: false,
      readOnly: true,
      boxes: [
        {
          name: 'documents',
          type: 'list',
          // A list box *without* a label → renders as a headerless Panel (contrast with the labelled
          // "Owners" list box on the Owners tab).
          card: true,
          readOnly: true,
          list: {
            reference: referenceTo(DOCUMENTS_RESOURCE),
            target: 'property_id',
            // Search (`q`) stays shown inline in the toolbar (`isAlwaysOn`); the rest go to the
            // filter drawer. Listing them all keeps `category` / `signed` available (a `filters` list
            // is the whole selection, so omitting them would drop them).
            filters: [{name: 'q', isAlwaysOn: true}, {name: 'category'}, {name: 'signed'}],
            // List action (reference-bound → rendered in the list header): opens the documents
            // `bulk_upload` action view (files + note) in a dialog.
            listActions: [
              {
                name: 'bulk_upload',
                label: 'Bulk document upload',
                icon: 'Description',
                // A single-column form (dropzone + note), so cap it narrow instead of the `xl` default.
                action: {type: 'view', isDetail: false, view: dialogView('bulk_upload', 'sm')},
              },
            ],
          },
          boxes: [fd('title'), fd('category'), fd('issued_on'), fd('amount')],
        },
      ],
    },
    // A gallery box as the whole tab — it fills the view, so its frame fits the viewport height.
    {
      name: 'gallery_tab',
      type: 'gallery',
      label: 'Gallery',
      card: true,
      readOnly: true,
      gallery: {
        reference: referenceTo(PHOTOS_RESOURCE),
        target: 'property_id',
        imageField: 'image',
      },
    },
    // The same gallery nested last in a card below a field — still on the last path.
    {
      name: 'nested_gallery_tab',
      type: 'simple',
      label: 'Nested gallery',
      card: true,
      readOnly: false,
      boxes: [
        fd('note'),
        {
          name: 'nested_photos',
          type: 'gallery',
          label: 'Photos',
          card: true,
          readOnly: false,
          gallery: {
            reference: referenceTo(PHOTOS_RESOURCE),
            target: 'property_id',
            imageField: 'image',
          },
        },
      ],
    },
  ],
};

// Create form — a `wizard` box: two steps over nested simple boxes (everything except the computed
// status flags). The wizard's `bottomActions` put Save in its own toolbar row, beside Prev / Next (on
// the last step, as this is a create form); the view's empty `bottomActions` drop the form's default
// Save bar below, so the button is not shown twice.
// This is the harness's `wizard` box-type coverage — a wizard belongs on a create form, not a detail
// tab.
const PROPERTY_CREATE_BOX: BoxSchema = {
  name: 'create',
  type: 'wizard',
  card: false,
  label: 'New property',
  readOnly: false,
  wizard: {showToolbarNavigation: true, validateSteps: false},
  bottomActions: [{name: 'save', label: 'Save', action: {type: 'save', isDetail: false}}],
  boxes: [
    {
      name: 'step_basic',
      type: 'simple',
      label: 'Basic info',
      card: false,
      readOnly: false,
      boxes: [fd('address'), fd('type'), fd('layout'), fd('area')],
    },
    {
      name: 'step_management',
      type: 'simple',
      label: 'Management and parameters',
      card: false,
      readOnly: false,
      boxes: [fd('owner_id'), fd('involvement'), fd('unit_number'), fd('heating')],
    },
  ],
};

// Custom action ("report an issue"): a small form submitted from a property's detail. A bare,
// card-less field group (no label / card → `SchemaSimpleBox` renders a transparent `Section`) so
// the form sits directly on the dialog surface rather than in a nested panel — the dialog already
// supplies the title (the view `label`) and the surrounding card.
const PROPERTY_REPORT_BOX: BoxSchema = {
  name: 'report',
  type: 'simple',
  card: false,
  readOnly: false,
  boxes: [fd('reason'), fd('note')],
};

// Compact quick-info layout for the docked side panel (single row click). A bare, card-less field
// group (no label / card / actions → `SchemaSimpleBox` renders a transparent `Section`): the side
// panel is already a card, so the preview lists the property attributes flush inside it, with no
// nested panel of its own. Deliberately far smaller than PROPERTY_DETAIL_BOX (the tabbed full
// detail reached by double click), so the panel reads as a preview, not the page.
const PROPERTY_PREVIEW_BOX: BoxSchema = {
  name: 'preview',
  type: 'simple',
  card: false,
  readOnly: false,
  boxes: [fd('address'), fd('type'), fd('layout'), fd('area'), fd('owner_id'), fd('involvement')],
};

// "Photo management" subpage body — a plain, read-only photos list (image + caption) scoped to the
// property (`target: property_id`), with no extra controls. Reached from the Photos gallery box's
// "Manage photos" toolbar action.
const PROPERTY_MANAGE_PHOTOS_BOX: BoxSchema = {
  name: 'manage_photos',
  type: 'list',
  label: 'Photo management',
  card: true,
  readOnly: true,
  list: {reference: referenceTo(PHOTOS_RESOURCE), target: 'property_id'},
  boxes: [fd('image'), fd('caption')],
};

const PROPERTY_ENDPOINT: EndpointsSchema = {
  get: {fields: PROPERTY_FIELDS, filters: PROPERTY_FILTERS},
  post: {fields: PROPERTY_FIELDS},
  put: {fields: PROPERTY_FIELDS},
  patch: {fields: []},
  delete: {fields: []},
};

const PROPERTY_RESOURCE_SCHEMA: LocalResourceSchema = {
  name: 'properties',
  pkFieldName: 'id',
  url: PROPERTIES_URL,
  actions: PROPERTY_RECORD_ACTIONS,
  endpoints: PROPERTY_ENDPOINT,
  views: [
    {
      name: 'list',
      type: 'list',
      isDetail: false,
      endpoint: {method: 'get'},
      list: {
        boxes: PROPERTY_LIST_COLUMNS,
        filters: PROPERTY_LIST_FILTERS,
        defaultSorting: {fieldName: 'id', direction: 'asc'},
        toolbarActions: CREATE_ACTIONS,
        // Single click docks a compact preview beside the table (the `preview` action opens the
        // `preview` show view in `sidepanel` mode); double click opens the full detail (`show`,
        // overridden to `dialog` mode on `PROPERTY_RECORD_ACTIONS`) in a dialog instead of navigating
        // to its own page. The schema-layer analogue of the admin `PropertyList` side panel.
        singleClickAction: {name: 'preview'},
        doubleClickAction: {name: 'show'},
      },
    },
    {
      name: 'show',
      type: 'show',
      isDetail: true,
      label: 'Property',
      endpoint: {method: 'get'},
      detail: {box: PROPERTY_DETAIL_BOX},
      // A backend-supplied trail (overrides the route-derived one) with three crumbs, so the header
      // breadcrumb exercises the collapse: the middle crumb folds behind the `…` popover.
      breadcrumbs: [
        {
          name: 'properties',
          label: 'Properties',
          priority: 0,
          type: 'link',
          link: {url: `/${PROPERTIES_RESOURCE}`},
        },
        {
          name: 'locality',
          label: 'London – Holborn',
          priority: 1,
          type: 'link',
          link: {url: `/${PROPERTIES_RESOURCE}`},
        },
        {name: 'detail', label: 'Flat 13, 57 Kingsway', priority: 2, type: 'text'},
      ],
    },
    {
      name: 'preview',
      type: 'show',
      isDetail: true,
      label: 'Property preview',
      endpoint: {method: 'get'},
      // Quick-info shown in the docked side panel; the default show toolbar (edit / delete) still
      // renders in the panel header, mirroring the admin-layer preview panel.
      detail: {box: PROPERTY_PREVIEW_BOX},
    },
    {
      name: 'edit',
      type: 'edit',
      isDetail: true,
      label: 'Edit property',
      endpoint: {method: 'put'},
      // No app-bar actions while editing — suppress the auto-generated edit / report / delete toolbar
      // (the detail/show view keeps them). The form's own Save/Cancel live at the bottom.
      detail: {box: PROPERTY_DETAIL_BOX, toolbarActions: []},
    },
    {
      name: 'create',
      type: 'create',
      isDetail: false,
      label: 'New property',
      endpoint: {method: 'post'},
      // Empty toolbar actions: a new record has nothing to edit / delete, so suppress the auto-
      // generated detail toolbar actions (they would otherwise show on the create view).
      // Empty bottom actions: Save sits in the wizard's toolbar (see PROPERTY_CREATE_BOX).
      detail: {box: PROPERTY_CREATE_BOX, toolbarActions: [], bottomActions: []},
    },
    {
      name: 'report',
      type: 'action',
      isDetail: true,
      label: 'Report an issue',
      endpoint: {
        method: 'post',
        reference: referenceTo(PROPERTIES_RESOURCE, {actionName: 'report'}),
      },
      detail: {
        box: PROPERTY_REPORT_BOX,
        // Empty toolbar actions: this action form has nothing to edit / delete, so suppress the
        // auto-generated detail toolbar (edit / delete would otherwise show in the dialog header).
        toolbarActions: [],
        bottomActions: [
          {
            name: 'save',
            label: 'Submit report',
            // Opened as a dialog from the detail toolbar → `prev` closes the dialog and returns to
            // the detail on submit (rather than navigating away to the list).
            action: {type: 'save', isDetail: true, save: {data: {}, afterSave: 'prev'}},
          },
        ],
      },
    },
    // "Photo management" — a detail-scoped, routed (`redirect`) subpage reached from the Photos
    // gallery box toolbar. A read-only `list` box (the property's photos), no controls / bottom
    // actions. Routed at `/…/properties/:id/a/manage_photos`.
    {
      name: 'manage_photos',
      type: 'action',
      isDetail: true,
      label: 'Photo management',
      endpoint: {
        method: 'get',
        reference: referenceTo(PROPERTIES_RESOURCE, {actionName: 'manage_photos'}),
      },
      detail: {box: PROPERTY_MANAGE_PHOTOS_BOX, toolbarActions: []},
    },
  ],
};

// ----------------------------------------------------------------------------
// Owners — minimal schema (target of the property `owner` relation).
// ----------------------------------------------------------------------------

const OWNER_FIELDS: FieldSchema[] = [
  {name: 'id', type: 'integer', label: 'ID', readOnly: true, sortable: true},
  {name: 'full_name', type: 'string', format: 'text', label: 'Name', sortable: true},
  {name: 'first_name', type: 'string', format: 'text', label: 'First name'},
  {name: 'surname', type: 'string', format: 'text', label: 'Surname', sortable: true},
  {name: 'email', type: 'string', format: 'email', label: 'Email'},
  {name: 'phone', type: 'string', format: 'phone', label: 'Phone'},
];

const OWNER_FILTERS: FilterSchema[] = [
  {name: 'q', type: 'string', format: 'search', label: 'Search'},
];

const OWNER_LIST_FILTERS: FilterDescriptor[] = [{name: 'q', isAlwaysOn: true}];

// Half-width "Contact" card (e-mail + phone). Shared by every owner box — it sits beside a "Name"
// card whose fields differ per view.
const OWNER_CONTACT_CARD: BoxSchema = {
  name: 'contact',
  type: 'simple',
  label: 'Contact',
  card: true,
  readOnly: false,
  gridItem: HALF,
  boxes: [fd('email'), fd('phone')],
};

// Two half-width cards side by side: "Name" beside "Contact".
// Show reads the combined `full_name`; edit splits it into `first_name` + `surname` so both parts
// are editable (a combined read-only name can't be edited field by field).
const OWNER_DETAIL_BOX: BoxSchema = {
  name: 'owner',
  type: 'grid',
  card: false,
  readOnly: false,
  boxes: [
    {
      name: 'name',
      type: 'simple',
      label: 'Name',
      card: true,
      readOnly: false,
      gridItem: HALF,
      boxes: [fd('full_name')],
    },
    OWNER_CONTACT_CARD,
  ],
};

// A tab box (instead of the read-only detail's side-by-side cards) - shared by both `edit` and
// `create` below, both opened in a dialog (OWNER_RECORD_ACTIONS / OWNER_CREATE_ACTIONS). Reachable
// from the owners list, the owner detail toolbar, AND from inside the property detail's own
// "Owners" tab box (the owners list box there, see PROPERTY_DETAIL_BOX) - so this doubles as
// coverage for a tab box nested inside a dialog opened from a page that itself has a tab box.
// The "Name" card is the only thing the two views differ in, hence `nameBoxes`.
const ownerFormBox = (nameBoxes: FieldDescriptor[]): BoxSchema => ({
  name: 'owner',
  type: 'tab',
  readOnly: false,
  tab: {showToolbarNavigation: false},
  boxes: [
    {
      name: 'name',
      type: 'simple',
      label: 'Name',
      readOnly: false,
      boxes: nameBoxes,
    },
    {
      name: 'contact',
      type: 'simple',
      label: 'Contact',
      readOnly: false,
      boxes: [fd('email'), fd('phone')],
    },
  ],
});

// Edit opens with the record's `id`. It carries `readOnly: true` in OWNER_FIELDS, so the form
// renders it as a read-only value instead of an input - coverage for a read-only field sitting
// among editable ones in an edit form.
const OWNER_EDIT_BOX: BoxSchema = ownerFormBox([fd('id'), fd('first_name'), fd('surname')]);

// Create has no id yet, so its "Name" card starts straight at the editable name fields.
const OWNER_CREATE_BOX: BoxSchema = ownerFormBox([fd('first_name'), fd('surname')]);

// "Link existing owner" action form — a single owner-picker autocomplete over the owners resource
// (`format: relation` → SchemaReferenceInput). Lives on the owners `patch` method so it
// stays separate from the create form (which owns `post`).
const OWNER_LINK_FIELDS: FieldSchema[] = [
  {
    name: 'owner_id',
    type: 'integer',
    format: 'relation',
    reference: referenceTo(OWNERS_RESOURCE),
    label: 'Owner',
    required: true,
  },
];

// Card-less form box for the dialog — the dialog supplies the surface and title, so the box just
// holds the single owner autocomplete.
const OWNER_LINK_BOX: BoxSchema = {
  name: 'link_owner',
  type: 'simple',
  card: false,
  readOnly: false,
  boxes: [fd('owner_id')],
};

const OWNER_ENDPOINT: EndpointsSchema = {
  get: {fields: OWNER_FIELDS, filters: OWNER_FILTERS},
  post: {fields: OWNER_FIELDS},
  put: {fields: OWNER_FIELDS},
  patch: {fields: OWNER_LINK_FIELDS},
  delete: {fields: []},
};

const OWNER_RESOURCE_SCHEMA: LocalResourceSchema = {
  name: 'owners',
  pkFieldName: 'id',
  url: OWNERS_URL,
  actions: OWNER_RECORD_ACTIONS,
  endpoints: OWNER_ENDPOINT,
  views: [
    {
      name: 'list',
      type: 'list',
      isDetail: false,
      endpoint: {method: 'get'},
      list: {
        boxes: [fd('full_name', {sortable: true}), fd('email'), fd('phone')],
        filters: OWNER_LIST_FILTERS,
        defaultSorting: {fieldName: 'surname', direction: 'asc'},
        toolbarActions: OWNER_CREATE_ACTIONS,
      },
    },
    {
      name: 'show',
      type: 'show',
      isDetail: true,
      label: 'Owner',
      endpoint: {method: 'get'},
      detail: {box: OWNER_DETAIL_BOX},
    },
    {
      name: 'edit',
      type: 'edit',
      isDetail: true,
      label: 'Edit owner',
      endpoint: {method: 'put'},
      // No toolbar actions while editing — suppress the auto-generated delete (the owner detail keeps
      // it). The dialog's own footer Save/Cancel handle submitting.
      detail: {box: OWNER_EDIT_BOX, toolbarActions: []},
    },
    {
      name: 'create',
      type: 'create',
      isDetail: false,
      label: 'New owner',
      endpoint: {method: 'post'},
      detail: {
        // Empty toolbar actions — nothing to edit / delete on a not-yet-created owner.
        toolbarActions: [],
        // Same split as edit: "Name" (first name + surname) beside "Contact", minus the id.
        box: OWNER_CREATE_BOX,
      },
    },
    // A list-level `action` view opened in a dialog from the property detail's Owners list box.
    // Its form is a single owner autocomplete; the bottom Save "links" the chosen existing owner.
    {
      name: 'link_owner',
      type: 'action',
      isDetail: false,
      label: 'Link an existing owner',
      endpoint: {
        method: 'patch',
        reference: referenceTo(OWNERS_RESOURCE, {actionName: 'link_owner'}),
      },
      detail: {
        box: OWNER_LINK_BOX,
        // Suppress the auto-generated owner edit / delete toolbar actions (they would otherwise leak
        // into the dialog header, as they do on the owner detail).
        toolbarActions: [],
        bottomActions: [
          {
            name: 'save',
            label: 'Link',
            action: {type: 'save', isDetail: false, save: {data: {}, afterSave: 'prev'}},
          },
        ],
      },
    },
  ],
};

// ----------------------------------------------------------------------------
// Photos — minimal list-only schema backing the property gallery box (no menu, referenced by url).
// ----------------------------------------------------------------------------

const PHOTO_FIELDS: FieldSchema[] = [
  {name: 'id', type: 'integer', label: 'ID', readOnly: true, sortable: true},
  {name: 'image', type: 'object', format: 'base64-image', label: 'Photos'},
  {
    name: 'property_id',
    type: 'integer',
    format: 'relation',
    reference: referenceTo(PROPERTIES_RESOURCE),
    label: 'Property',
  },
  {name: 'caption', type: 'string', format: 'text', label: 'Caption'},
];

const PHOTO_ENDPOINT: EndpointsSchema = {
  get: {fields: PHOTO_FIELDS},
  post: {fields: []},
  put: {fields: []},
  patch: {fields: []},
  delete: {fields: []},
};

const PHOTO_RESOURCE_SCHEMA: LocalResourceSchema = {
  name: 'photos',
  pkFieldName: 'id',
  url: PHOTOS_URL,
  actions: [],
  endpoints: PHOTO_ENDPOINT,
  views: [
    {
      name: 'list',
      type: 'list',
      isDetail: false,
      endpoint: {method: 'get'},
      list: {boxes: [fd('image'), fd('caption')]},
    },
  ],
};

// ----------------------------------------------------------------------------
// Documents — field, filter and list view schema (relates to a property; list-only).
// ----------------------------------------------------------------------------

const DOCUMENT_FIELDS: FieldSchema[] = [
  {name: 'id', type: 'integer', label: 'ID', readOnly: true, sortable: true},
  {name: 'title', type: 'string', format: 'text', label: 'Title', required: true, sortable: true},
  {
    name: 'category',
    type: 'string',
    format: 'choices',
    label: 'Category',
    enum: asEnum(DOCUMENT_CATEGORIES),
    required: true,
    sortable: true,
  },
  {
    name: 'property_id',
    type: 'integer',
    format: 'relation',
    reference: referenceTo(PROPERTIES_RESOURCE),
    label: 'Property',
  },
  {name: 'issued_on', type: 'string', format: 'date', label: 'Issued on', sortable: true},
  {name: 'valid_until', type: 'string', format: 'date', label: 'Valid until'},
  {
    name: 'amount',
    type: 'number',
    format: 'decimal',
    label: 'Amount',
    sortable: true,
    options: {number: {style: 'currency', currency: 'USD', maximumFractionDigits: 0}},
  },
  {name: 'signed', type: 'boolean', label: 'Signed'},
  {name: 'note', type: 'string', format: 'text', label: 'Note'},
];

const DOCUMENT_FILTERS: FilterSchema[] = [
  {name: 'q', type: 'string', format: 'search', label: 'Search'},
  {
    name: 'category',
    type: 'string',
    format: 'choices',
    label: 'Category',
    enum: asEnum(DOCUMENT_CATEGORIES),
  },
  {name: 'signed', type: 'boolean', label: 'Signed'},
];

const DOCUMENT_LIST_COLUMNS: FieldDescriptor[] = [
  fd('title', {sortable: true}),
  fd('category', {sortable: true, format: 'choices', enum: asEnum(DOCUMENT_CATEGORIES)}),
  fd('property_id', {format: 'relation', reference: referenceTo(PROPERTIES_RESOURCE)}),
  fd('issued_on', {sortable: true}),
  fd('amount', {sortable: true}),
  fd('signed'),
];

const DOCUMENT_LIST_FILTERS: FilterDescriptor[] = [
  {name: 'q', isAlwaysOn: true},
  {name: 'category', isAlwaysOn: true},
  {name: 'signed'},
];

// Bulk-upload action form (opened in a dialog from the property detail's Documents list toolbar):
// a multi-file upload input (`files`) + an optional note. These back the `bulk_upload` action's
// `post` method schema, so they live on the documents `post` endpoint below.
const DOCUMENT_BULK_UPLOAD_FIELDS: FieldSchema[] = [
  {
    name: 'files',
    type: 'array',
    label: 'Files to upload',
    required: true,
    // An array of `base64-file` items renders the multi-file `UploadInput` (see defaultInputProvider).
    items: {type: 'object', format: 'base64-file'},
  },
  {name: 'note', type: 'string', format: 'text', label: 'Note'},
];

// Card-less form box for the dialog — the dialog supplies the surface and the title, so the box just
// stacks its two inputs.
const DOCUMENT_BULK_UPLOAD_BOX: BoxSchema = {
  name: 'bulk_upload',
  type: 'simple',
  card: false,
  readOnly: false,
  boxes: [fd('files'), fd('note')],
};

const DOCUMENT_ENDPOINT: EndpointsSchema = {
  get: {fields: DOCUMENT_FIELDS, filters: DOCUMENT_FILTERS},
  post: {fields: DOCUMENT_BULK_UPLOAD_FIELDS},
  put: {fields: []},
  patch: {fields: []},
  delete: {fields: []},
};

const DOCUMENT_RESOURCE_SCHEMA: LocalResourceSchema = {
  name: 'documents',
  pkFieldName: 'id',
  url: DOCUMENTS_URL,
  actions: [],
  endpoints: DOCUMENT_ENDPOINT,
  views: [
    {
      name: 'list',
      type: 'list',
      isDetail: false,
      endpoint: {method: 'get'},
      list: {
        boxes: DOCUMENT_LIST_COLUMNS,
        filters: DOCUMENT_LIST_FILTERS,
        defaultSorting: {fieldName: 'issued_on', direction: 'desc'},
      },
    },
    // A list-level `action` view (not tied to a record) opened in a dialog from the Documents list
    // toolbar. Its form is DOCUMENT_BULK_UPLOAD_BOX; the bottom Save submits the upload.
    {
      name: 'bulk_upload',
      type: 'action',
      isDetail: false,
      label: 'Bulk document upload',
      endpoint: {
        method: 'post',
        reference: referenceTo(DOCUMENTS_RESOURCE, {actionName: 'bulk_upload'}),
      },
      detail: {
        box: DOCUMENT_BULK_UPLOAD_BOX,
        bottomActions: [
          {
            name: 'save',
            // `afterSave: 'prev'` closes the dialog and returns to the page it opened from (the
            // documents list, which `refreshSchema` reloads) — `'list'` would instead swap the view
            // in place, showing the list inside the dialog.
            label: 'Upload',
            action: {type: 'save', isDetail: false, save: {data: {}, afterSave: 'prev'}},
          },
        ],
      },
    },
  ],
};

// ----------------------------------------------------------------------------
// Payments — field, filter and list view schema (ties a property to an owner; list-only).
// ----------------------------------------------------------------------------

const PAYMENT_FIELDS: FieldSchema[] = [
  {name: 'id', type: 'integer', label: 'ID', readOnly: true, sortable: true},
  {
    name: 'property_id',
    type: 'integer',
    format: 'relation',
    reference: referenceTo(PROPERTIES_RESOURCE),
    label: 'Property',
  },
  {
    name: 'owner_id',
    type: 'integer',
    format: 'relation',
    reference: referenceTo(OWNERS_RESOURCE),
    label: 'Owner',
  },
  {
    name: 'variable_symbol',
    type: 'string',
    format: 'text',
    label: 'Payment reference',
    sortable: true,
  },
  {
    name: 'amount',
    type: 'number',
    format: 'decimal',
    label: 'Amount',
    sortable: true,
    options: {number: {style: 'currency', currency: 'USD', maximumFractionDigits: 0}},
  },
  {
    name: 'direction',
    type: 'string',
    format: 'choices',
    label: 'Direction',
    enum: PAYMENT_DIRECTION_ENUM,
  },
  {
    name: 'status',
    type: 'string',
    format: 'choices',
    label: 'Status',
    enum: PAYMENT_STATUS_ENUM,
    sortable: true,
  },
  {
    name: 'method',
    type: 'string',
    format: 'choices',
    label: 'Payment method',
    enum: asEnum(PAYMENT_METHODS),
  },
  {name: 'due_date', type: 'string', format: 'date', label: 'Due date', sortable: true},
  {name: 'paid_on', type: 'string', format: 'date', label: 'Paid on'},
  {name: 'note', type: 'string', format: 'text', label: 'Note'},
];

const PAYMENT_FILTERS: FilterSchema[] = [
  {name: 'q', type: 'string', format: 'search', label: 'Search'},
  {
    name: 'status',
    type: 'string',
    format: 'choices',
    label: 'Status',
    enum: PAYMENT_STATUS_ENUM,
  },
  {
    name: 'direction',
    type: 'string',
    format: 'choices',
    label: 'Direction',
    enum: PAYMENT_DIRECTION_ENUM,
  },
];

// Payment-only "mark as paid" action, the target of the list's *field* action column below (a
// `FieldAction` in python terms: a field descriptor whose value is a button running an action).
// `type: 'resource'` → a direct call on the record (PATCH `…/payments/:id/mark_paid`) rather than a
// view to open, so the row updates in place instead of navigating anywhere.
//
// Both `showInList` and `showInDetail` are false on purpose: those flags drive the *generated*
// buttons (the row-action column and the detail toolbar), and here the action's only trigger is the
// explicit field column — `SchemaActionField` looks the schema up by name in the record's
// `meta.schema.actions`, which ignores them. Keeping `showInList` false also leaves the datagrid's
// row-action column switched off entirely (payments carry no detail / edit / delete).
const PAYMENT_MARK_PAID_ACTION: ResourceActionSchema = {
  name: 'mark_paid',
  type: 'resource',
  isDetail: true,
  showInList: false,
  showInDetail: false,
  label: 'Mark as paid',
  icon: 'CheckCircle',
  color: 'success',
  // `path` is what reaches the data provider's `callAction` (the mock keys its handler off it).
  resource: {endpoint: {method: 'patch', path: 'mark_paid'}, data: {}},
  confirmDialog: {
    title: 'Mark payment as paid',
    message: 'Are you sure you want to mark this payment as paid?',
  },
};

// Hides the `mark_paid` action on payments that are settled or cancelled — nothing left to pay in
// either state.
const PAYMENT_MARK_PAID_SHOW_QUERY = 'record.status != "Paid" && record.status != "Cancelled"';

// The field action itself — a field descriptor carrying an `action` instead of a value, so
// `SchemaFieldOrInput` routes it to `SchemaActionField` and the slot renders a button. This is the
// list column's version, with its own label for the column header; the detail card below builds a
// label-less descriptor of its own (the button already carries the action's label, and the row
// would otherwise print "Mark as paid" twice), sharing only the `showQuery`.
const PAYMENT_MARK_PAID_FIELD: FieldDescriptor = fd('mark_paid', {
  label: 'Mark as paid',
  action: {name: 'mark_paid'},
  options: {dynamicRender: {showQuery: PAYMENT_MARK_PAID_SHOW_QUERY}},
});

// Payments reuse the shared `show` row action so the detail view below is reachable from the list
// (eye button + row-click target). They deliberately get no edit / delete: the only thing this
// resource offers beyond reading is settling the payment, and that is `mark_paid`.
const PAYMENT_SHOW_ACTION: ResourceActionSchema = {
  name: 'show',
  type: 'view',
  isDetail: true,
  showInList: true,
  showInDetail: false,
  label: 'Detail',
  icon: 'Visibility',
  view: redirectView('show'),
};

const PAYMENT_RECORD_ACTIONS: ResourceActionSchema[] = [
  PAYMENT_SHOW_ACTION,
  PAYMENT_MARK_PAID_ACTION,
];

// Payment detail (show) layout — two half-width cards, mirroring the owner detail's grid shape. "Settlement" carries the same `mark_paid` field
// action as the list column, and that is the point of the pairing: one descriptor, two renderings. Outside a collection nothing
// sets `isInCollection`, so `SchemaActionField` leaves `showLabel` undefined and the button keeps
// its label instead of collapsing to the bare icon it becomes in a datagrid cell.
const PAYMENT_DETAIL_BOX: BoxSchema = {
  name: 'payment',
  type: 'grid',
  card: false,
  readOnly: false,
  boxes: [
    {
      name: 'summary',
      type: 'simple',
      label: 'Payment',
      card: true,
      readOnly: false,
      gridItem: HALF,
      boxes: [
        fd('variable_symbol'),
        fd('property_id'),
        fd('owner_id'),
        fd('amount'),
        fd('direction'),
      ],
    },
    {
      name: 'settlement',
      type: 'simple',
      label: 'Settlement',
      card: true,
      readOnly: false,
      gridItem: HALF,
      boxes: [
        fd('status'),
        fd('method'),
        fd('due_date'),
        fd('mark_paid', {
          action: {name: 'mark_paid'},
          options: {dynamicRender: {showQuery: PAYMENT_MARK_PAID_SHOW_QUERY}},
        }),
        fd('paid_on'),
      ],
    },
    {
      name: 'note_item',
      type: 'simple',
      label: 'Note',
      card: true,
      readOnly: false,
      gridItem: FULL,
      boxes: [fd('note')],
    },
  ],
};

const PAYMENT_LIST_COLUMNS: FieldDescriptor[] = [
  fd('variable_symbol', {sortable: true}),
  fd('property_id', {format: 'relation', reference: referenceTo(PROPERTIES_RESOURCE)}),
  fd('amount', {sortable: true}),
  fd('direction', {format: 'choices', enum: PAYMENT_DIRECTION_ENUM}),
  fd('status', {sortable: true, format: 'choices', enum: PAYMENT_STATUS_ENUM}),
  fd('due_date', {sortable: true}),
  PAYMENT_MARK_PAID_FIELD,
];

const PAYMENT_LIST_FILTERS: FilterDescriptor[] = [
  {name: 'q', isAlwaysOn: true},
  {name: 'status', isAlwaysOn: true},
  {name: 'direction'},
];

const PAYMENT_ENDPOINT: EndpointsSchema = {
  get: {fields: PAYMENT_FIELDS, filters: PAYMENT_FILTERS},
  post: {fields: []},
  put: {fields: []},
  patch: {fields: []},
  delete: {fields: []},
};

const PAYMENT_RESOURCE_SCHEMA: LocalResourceSchema = {
  name: 'payments',
  pkFieldName: 'id',
  url: PAYMENTS_URL,
  actions: PAYMENT_RECORD_ACTIONS,
  endpoints: PAYMENT_ENDPOINT,
  views: [
    {
      name: 'list',
      type: 'list',
      isDetail: false,
      endpoint: {method: 'get'},
      list: {
        boxes: PAYMENT_LIST_COLUMNS,
        filters: PAYMENT_LIST_FILTERS,
        defaultSorting: {fieldName: 'due_date', direction: 'desc'},
      },
    },
    {
      name: 'show',
      type: 'show',
      isDetail: true,
      label: 'Payment',
      endpoint: {method: 'get'},
      // No `toolbarActions` override needed: neither payment action sets `showInDetail`, so the
      // header toolbar stays empty and the `mark_paid` field button is the detail's only trigger.
      detail: {box: PAYMENT_DETAIL_BOX},
    },
  ],
};

// ----------------------------------------------------------------------------
// Service schema (GlobalResourceSchema[]) — drives resource registration + routing.
// ----------------------------------------------------------------------------

const PROPERTY_BASE_VIEWS: GlobalViewSchema[] = [
  {name: 'list', type: 'list', isDetail: false, endpoint: {method: 'get'}},
  {name: 'create', type: 'create', isDetail: false, endpoint: {method: 'post'}},
  {name: 'edit', type: 'edit', isDetail: true, endpoint: {method: 'put'}},
  {name: 'show', type: 'show', isDetail: true, endpoint: {method: 'get'}},
  // Preview show view, docked into the list side panel (single click). `mode: sidepanel` is the
  // default the row activation inherits when opening it.
  {name: 'preview', type: 'show', isDetail: true, mode: 'sidepanel', endpoint: {method: 'get'}},
  // Opens as a dialog from the property detail toolbar (the `report` action button); `mode: dialog`
  // is what the toolbar action inherits when resolving this target view.
  {
    name: 'report',
    type: 'action',
    isDetail: true,
    mode: 'dialog',
    endpoint: {method: 'post', reference: referenceTo(PROPERTIES_RESOURCE, {actionName: 'report'})},
  },
  // "Photo management" subpage — a routed (`redirect`) detail action view, so its toolbar button
  // navigates to `/…/properties/:id/a/manage_photos` instead of opening an overlay.
  {
    name: 'manage_photos',
    type: 'action',
    isDetail: true,
    mode: 'redirect',
    endpoint: {
      method: 'get',
      reference: referenceTo(PROPERTIES_RESOURCE, {actionName: 'manage_photos'}),
    },
  },
];

const OWNER_BASE_VIEWS: GlobalViewSchema[] = [
  {name: 'list', type: 'list', isDetail: false, endpoint: {method: 'get'}},
  {name: 'create', type: 'create', isDetail: false, endpoint: {method: 'post'}},
  {name: 'edit', type: 'edit', isDetail: true, endpoint: {method: 'put'}},
  {name: 'show', type: 'show', isDetail: true, endpoint: {method: 'get'}},
  // Base view for the "link existing owner" action so its list-box toolbar button resolves. Dialog.
  {
    name: 'link_owner',
    type: 'action',
    isDetail: false,
    mode: 'dialog',
    endpoint: {
      method: 'patch',
      reference: referenceTo(OWNERS_RESOURCE, {actionName: 'link_owner'}),
    },
  },
];

const DOCUMENT_BASE_VIEWS: GlobalViewSchema[] = [
  {name: 'list', type: 'list', isDetail: false, endpoint: {method: 'get'}},
  // Base view for the bulk-upload action so `getGlobalViewSchema` resolves it (a toolbar action button
  // only renders when its target view is registered here). Opens as a dialog.
  {
    name: 'bulk_upload',
    type: 'action',
    isDetail: false,
    mode: 'dialog',
    endpoint: {
      method: 'post',
      reference: referenceTo(DOCUMENTS_RESOURCE, {actionName: 'bulk_upload'}),
    },
  },
];

const PAYMENT_BASE_VIEWS: GlobalViewSchema[] = [
  {name: 'list', type: 'list', isDetail: false, endpoint: {method: 'get'}},
  {name: 'show', type: 'show', isDetail: true, endpoint: {method: 'get'}},
];

const PHOTO_BASE_VIEWS: GlobalViewSchema[] = [
  {name: 'list', type: 'list', isDetail: false, endpoint: {method: 'get'}},
];

// A resource menu entry pointing at the resource's own list view — the left-nav item the schema
// layer renders (icons are MUI icon names, matching `admin/pages` `_shell`). `priority` sets order.
const listMenu = (name: string, label: string, icon: string, priority: number): MenuSchema => ({
  name,
  label,
  icon,
  priority,
  type: 'view',
  view: {name: 'list', choices: [], mode: 'redirect', parameters: {}},
});

const SERVICE_SCHEMA: ServiceSchema = [
  {
    name: 'properties',
    pkFieldName: 'id',
    label: 'Properties',
    url: PROPERTIES_URL,
    // Dashboard-eligible + aggregatable: backs table / simple-aggregate widgets and (via the
    // aggregate endpoint) the aggregate / bar / pie / line widgets in the dashboard harness.
    menu: listMenu('properties', 'Properties', 'Home', 20),
    views: PROPERTY_BASE_VIEWS,
    actions: PROPERTY_BASE_ACTIONS,
  },
  {
    name: 'owners',
    pkFieldName: 'id',
    label: 'Owners',
    url: OWNERS_URL,
    // Dashboard-eligible but NOT aggregatable → offered for table / simple-aggregate widgets only
    // (exercises the wizard's per-widget-type resource gating in `resourceSupportsDataSource`).
    menu: listMenu('owners', 'Owners', 'Groups', 30),
    views: OWNER_BASE_VIEWS,
    actions: BASE_ACTIONS,
  },
  {
    name: 'documents',
    pkFieldName: 'id',
    label: 'Documents',
    url: DOCUMENTS_URL,
    menu: listMenu('documents', 'Documents', 'Description', 40),
    views: DOCUMENT_BASE_VIEWS,
    actions: [],
  },
  {
    name: 'payments',
    pkFieldName: 'id',
    label: 'Payments',
    url: PAYMENTS_URL,
    // The dashboard's main data source — rich enough (amount / status / direction / due_date) to
    // drive every chart widget type.
    menu: listMenu('payments', 'Payments', 'CreditCard', 50),
    views: PAYMENT_BASE_VIEWS,
    actions: toBaseActions(PAYMENT_RECORD_ACTIONS),
  },
  {
    // No `menu` → not shown in the left nav; only referenced by the property gallery box.
    name: 'photos',
    pkFieldName: 'id',
    label: 'Photos',
    url: PHOTOS_URL,
    views: PHOTO_BASE_VIEWS,
    actions: [],
  } satisfies GlobalResourceSchema,
];

// ----------------------------------------------------------------------------
// Czech localization — the schemas are authored in English; when a schema is requested for the `cs`
// locale, `localizeSchema` returns a deep copy with every human-readable string (`label`, plus the
// confirm-dialog `title` / `message`) translated through `LABELS_CS`. Enum *values* stay English (they
// match the fixture data); only their `label`s are translated, so choices/relations keep resolving
// while displaying Czech text. Any string missing from the dictionary falls back to the original.
// ----------------------------------------------------------------------------

const LABELS_CS: Record<string, string> = {
  // Menu / resources
  Properties: 'Nemovitosti',
  Owners: 'Vlastníci',
  Documents: 'Dokumenty',
  Payments: 'Platby',
  Photos: 'Fotografie',
  Gallery: 'Galerie',
  'Nested gallery': 'Vnořená galerie',
  // View / box titles
  Property: 'Nemovitost',
  'Property preview': 'Náhled nemovitosti',
  'Edit property': 'Úprava nemovitosti',
  'New property': 'Nová nemovitost',
  'Report an issue': 'Nahlásit závadu',
  Owner: 'Vlastník',
  'Edit owner': 'Úprava vlastníka',
  'New owner': 'Nový vlastník',
  'Address and parcels': 'Adresa a parcely',
  Location: 'Lokace',
  Contact: 'Kontakt',
  'Contact details': 'Kontaktní údaje',
  Advanced: 'Rozšířené',
  Flags: 'Příznaky',
  'Technical parameters': 'Technické parametry',
  'GPS (lat / lng)': 'GPS (šířka / délka)',
  Floors: 'Podlaží',
  Name: 'Jméno',
  // Create wizard steps
  'Basic info': 'Základní údaje',
  'Management and parameters': 'Správa a parametry',
  // Actions & confirm dialogs
  Detail: 'Detail',
  Preview: 'Náhled',
  Edit: 'Upravit',
  Delete: 'Smazat',
  Create: 'Vytvořit',
  Save: 'Uložit',
  'Link an existing owner': 'Spárovat existujícího vlastníka',
  Link: 'Spárovat',
  'Manage photos': 'Spravovat fotografie',
  'Photo management': 'Správa fotografií',
  'Submit report': 'Odeslat hlášení',
  'Delete record': 'Smazat záznam',
  'Are you sure you want to delete this record? This action cannot be undone.':
    'Opravdu chcete tento záznam smazat? Tuto akci nelze vrátit.',
  'Mark as paid': 'Uhradit',
  Payment: 'Platba',
  Settlement: 'Úhrada',
  'Mark payment as paid': 'Uhradit platbu',
  'Are you sure you want to mark this payment as paid?':
    'Opravdu chcete tuto platbu označit jako uhrazenou?',
  // Property fields
  Address: 'Adresa',
  Type: 'Typ',
  Layout: 'Dispozice',
  'Area (m²)': 'Plocha (m²)',
  'Service type': 'Forma správy',
  Heating: 'Vytápění',
  'Unit number': 'Číslo jednotky',
  Floor: 'Podlaží',
  'Floor count': 'Počet podlaží',
  Residential: 'K bydlení',
  'Step-free access': 'Bezbariérové',
  'Profile complete': 'Profil kompletní',
  Active: 'Aktivní',
  Note: 'Poznámka',
  'Bank account': 'Bankovní účet',
  'Owner name': 'Jméno vlastníka',
  'Land registry district': 'Katastrální území',
  'GPS latitude': 'GPS šířka',
  'GPS longitude': 'GPS délka',
  'Additional building numbers': 'Další čísla budovy',
  Number: 'Číslo',
  'Number type': 'Typ čísla',
  Parcels: 'Parcely',
  'Parcel number': 'Číslo parcely',
  'Plot area (m²)': 'Výměra (m²)',
  'Land type': 'Druh pozemku',
  Equipment: 'Vybavení',
  Reason: 'Důvod',
  Search: 'Hledat',
  // Owner fields
  'First name': 'Křestní jméno',
  Surname: 'Příjmení',
  Email: 'E-mail',
  Phone: 'Telefon',
  // Photo fields
  Caption: 'Popisek',
  // Document fields
  Title: 'Název',
  Category: 'Kategorie',
  'Issued on': 'Vystaveno',
  'Valid until': 'Platnost do',
  Amount: 'Částka',
  Signed: 'Podepsáno',
  // Bulk-upload action
  'Bulk document upload': 'Hromadný upload dokumentů',
  'Files to upload': 'Soubory k uploadu',
  Upload: 'Nahrát',
  // Document categories
  'Lease agreement': 'Nájemní smlouva',
  Invoice: 'Faktura',
  'Handover report': 'Předávací protokol',
  'Inspection report': 'Revizní zpráva',
  Other: 'Ostatní',
  // Payment fields
  'Payment reference': 'Variabilní symbol',
  Direction: 'Směr',
  Status: 'Stav',
  'Payment method': 'Způsob úhrady',
  'Due date': 'Splatnost',
  'Paid on': 'Uhrazeno dne',
  // Payment enums
  Income: 'Příjem',
  Expense: 'Výdaj',
  Paid: 'Uhrazeno',
  Pending: 'Čeká na úhradu',
  Overdue: 'Po splatnosti',
  Cancelled: 'Stornováno',
  'Bank transfer': 'Bankovní převod',
  Cash: 'Hotově',
  Card: 'Kartou',
  'Direct debit': 'Inkaso',
  // Property enums (types / layouts / involvement / heating / building kinds / parcel types /
  // equipment / reasons)
  Flat: 'Byt',
  House: 'Dům',
  Apartment: 'Apartmán',
  Land: 'Pozemek',
  Studio: '1 + kk',
  '1 bed': '1 + 1',
  '2 bed': '2 + 1',
  '3 bed': '3 + 1',
  '4 bed': '4 + 1',
  'Letting and management': 'Pronájem a správa',
  Management: 'Správa',
  Letting: 'Pronájem',
  District: 'Dálkové',
  Central: 'Ústřední',
  Local: 'Lokální',
  None: 'Žádné',
  Street: 'Popisné',
  Unit: 'Orientační',
  Registration: 'Evidenční',
  'Built-up area': 'Zastavěná plocha',
  Garden: 'Zahrada',
  'Other area': 'Ostatní plocha',
  'Arable land': 'Orná půda',
  'Air conditioning': 'Klimatizace',
  Pool: 'Bazén',
  Lift: 'Výtah',
  Damage: 'Poškození',
  Complaint: 'Stížnost',
  Maintenance: 'Údržba',
};

// Keys whose string values are human-readable and should be translated for `cs`.
const TRANSLATABLE_KEYS = new Set(['label', 'title', 'message']);

const localizeValue = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(localizeValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) =>
        TRANSLATABLE_KEYS.has(key) && typeof val === 'string'
          ? [key, LABELS_CS[val] ?? val]
          : [key, localizeValue(val)]
      )
    );
  }
  return value;
};

// Deep-clone + translate for `cs`; return the original (English) schema unchanged for every other
// locale. `cs` and `cs-CZ` both match.
const localizeSchema = <T>(schema: T, locale?: string): T =>
  locale?.toLowerCase().startsWith('cs') ? (localizeValue(schema) as T) : schema;

// ----------------------------------------------------------------------------
// Mock SchemaProvider — resolves the hand-authored schemas above by url, localized to the requested
// `meta.locale` (English by default, Czech for `cs`).
// ----------------------------------------------------------------------------

// A backend fills every action slot its author left unset with a `DefaultActions` entry; the mock
// schemas above set only what differs, and this adds the rest the same way.
const DEFAULT_ACTIONS: AnyActionDescriptor[] = [{type: 'default_actions'}];
const ROW_DEFAULT_ACTIONS: AnyActionDescriptor[] = [{type: 'default_actions', scope: 'detail'}];
const LIST_DEFAULT_ACTIONS: AnyActionDescriptor[] = [{type: 'default_actions', scope: 'list'}];

const withBoxDefaults = (box: BoxSchema): BoxSchema => ({
  ...box,
  boxes: box.boxes?.map((item) => (item.type === 'field' ? item : withBoxDefaults(item))),
  ...(box.list
    ? {
        list: {
          ...box.list,
          rowActions: box.list.rowActions ?? ROW_DEFAULT_ACTIONS,
          listActions: box.list.listActions ?? LIST_DEFAULT_ACTIONS,
        },
      }
    : {}),
});

const withBackendDefaults = (schema: LocalResourceSchema): LocalResourceSchema => ({
  ...schema,
  views: schema.views.map((view) =>
    view.type === 'list'
      ? {
          ...view,
          list: {
            ...view.list,
            rowActions: view.list?.rowActions ?? ROW_DEFAULT_ACTIONS,
            toolbarActions: view.list?.toolbarActions ?? DEFAULT_ACTIONS,
          },
        }
      : {
          ...view,
          ...(view.detail
            ? {
                detail: {
                  ...view.detail,
                  box: withBoxDefaults(view.detail.box),
                  toolbarActions: view.detail.toolbarActions ?? DEFAULT_ACTIONS,
                },
              }
            : {}),
        }
  ),
});

const RESOURCE_SCHEMA_BY_URL: Record<string, LocalResourceSchema> = {
  [PROPERTIES_URL]: withBackendDefaults(PROPERTY_RESOURCE_SCHEMA),
  [OWNERS_URL]: withBackendDefaults(OWNER_RESOURCE_SCHEMA),
  [DOCUMENTS_URL]: withBackendDefaults(DOCUMENT_RESOURCE_SCHEMA),
  [PAYMENTS_URL]: withBackendDefaults(PAYMENT_RESOURCE_SCHEMA),
  [PHOTOS_URL]: withBackendDefaults(PHOTO_RESOURCE_SCHEMA),
};

export const mockSchemaProvider: SchemaProvider = {
  getServiceSchema: (_serviceName, _serviceUrl, params) =>
    Promise.resolve(localizeSchema(SERVICE_SCHEMA, params?.meta?.locale)),
  getRecordSchema: (resourceUrl, _actionName, _recordId, params) => {
    const schema = RESOURCE_SCHEMA_BY_URL[resourceUrl];
    if (!schema) return Promise.reject(new Error(`No mock schema for ${resourceUrl}`));
    return Promise.resolve(localizeSchema(schema, params?.meta?.locale));
  },
  listPreferences: () => Promise.resolve({}),
  setPreference: () => Promise.resolve(),
  deletePreference: () => Promise.resolve(),
  deleteAllPreferences: () => Promise.resolve(),
};

// ----------------------------------------------------------------------------
// Mock ServiceDataProvider — ra-data-fakerest for CRUD, decorated with the `meta`
// sidecar every HabRecord carries (`repr` powers recordRepresentation / relation labels).
// ----------------------------------------------------------------------------

const REPR: Record<string, (record: Record<string, unknown>) => string> = {
  [PROPERTIES_RESOURCE]: (record) => String(record.address ?? ''),
  [OWNERS_RESOURCE]: (record) => String(record.full_name ?? ''),
  [DOCUMENTS_RESOURCE]: (record) => String(record.title ?? ''),
  [PAYMENTS_RESOURCE]: (record) => `Payment ${record.variable_symbol ?? ''}`.trim(),
  [PHOTOS_RESOURCE]: (record) => String(record.caption ?? ''),
};

// Only properties and owners carry the standard detail / edit / delete row actions. Payments carry
// just `mark_paid` — no row-action buttons of their own, but the entry is what lets the list's
// `mark_paid` *field* column resolve its schema (`SchemaActionField` reads `record.meta.schema`).
const RECORD_ACTIONS_BY_RESOURCE: Record<string, ResourceActionSchema[]> = {
  [PROPERTIES_RESOURCE]: PROPERTY_RECORD_ACTIONS,
  [OWNERS_RESOURCE]: OWNER_RECORD_ACTIONS,
  [PAYMENTS_RESOURCE]: PAYMENT_RECORD_ACTIONS,
};

// The per-record `meta.schema.actions` are what the row-action buttons and the detail toolbar read
// (Detail / Edit / Delete / Report an issue, incl. the delete confirm dialog). They come from the
// *data* endpoint, so — mirroring a real backend — they are localized to the request's `locale`
// (threaded in as `params.meta.locale` by the data views, see HAB-782), not the store. This is why a
// language switch, which changes each data query's key and refetches, flips the action labels too.
const decorate = (
  resource: string,
  record: Record<string, unknown>,
  locale?: string
): HabRecord => {
  const resourceName = resource.split('/')[1] ?? resource;
  const actions = RECORD_ACTIONS_BY_RESOURCE[resource] ?? [];
  const meta: RecordMeta = {
    schema: {name: resourceName, pkFieldName: 'id', actions: localizeSchema(actions, locale)},
    repr: REPR[resource]?.(record) ?? String(record.id ?? ''),
    tags: [],
  };
  return {...record, meta} as HabRecord;
};

/**
 * Fresh mock data provider per shell mount (each story starts from a clean, isolated data set).
 * Wraps `ra-data-fakerest` and decorates every read/write result with the `meta` sidecar; the
 * habarico `callAction` / `search` / `aggregate` extensions are stubbed (unused by these stories).
 */
export const createMockDataProviderFactory =
  () =>
  (_servicesSchema: ServicesSchema): ServiceDataProvider => {
    const base: DataProvider = fakeDataProvider(
      {
        // Inject the nested `contact` object here so each property carries the object the `object`
        // detail box (Contact tab) reads, without hand-writing it on all eight fixtures above.
        [PROPERTIES_RESOURCE]: PROPERTIES.map((property) => ({
          ...property,
          contact: {
            email: `management+${property.id}@example.com`,
            phone: `+44 20 7946 100${property.id}`,
          },
          bank_account: `20-00-00 ${12345678 + property.id}`,
        })),
        [OWNERS_RESOURCE]: OWNERS.map((owner) => ({...owner})),
        [DOCUMENTS_RESOURCE]: DOCUMENTS.map((document) => ({...document})),
        [PAYMENTS_RESOURCE]: PAYMENTS.map((payment) => ({...payment})),
        [PHOTOS_RESOURCE]: PHOTOS.map((photo) => ({...photo})),
      },
      false
    );

    // `locale` is threaded in by the data views as `params.meta.locale` (HAB-782); the decorate step
    // localizes each record's `meta.schema.actions` with it, so action labels follow the language.
    const mapList = async <T extends {data: Record<string, unknown>[]}>(
      resource: string,
      promise: Promise<T>,
      locale?: string
    ) => {
      const result = await promise;
      return {...result, data: result.data.map((record) => decorate(resource, record, locale))};
    };
    const mapOne = async <T extends {data: Record<string, unknown>}>(
      resource: string,
      promise: Promise<T>,
      locale?: string
    ) => {
      const result = await promise;
      return {...result, data: decorate(resource, result.data, locale)};
    };

    return {
      ...base,
      getList: (resource, params) =>
        mapList(resource, base.getList(resource, params), params.meta?.locale),
      getMany: (resource, params) =>
        mapList(resource, base.getMany(resource, params), params.meta?.locale),
      getManyReference: (resource, params) =>
        mapList(resource, base.getManyReference(resource, params), params.meta?.locale),
      getOne: (resource, params) =>
        mapOne(resource, base.getOne(resource, params), params.meta?.locale),
      create: (resource, params) =>
        mapOne(resource, base.create(resource, params), params.meta?.locale),
      update: (resource, params) =>
        mapOne(resource, base.update(resource, params), params.meta?.locale),
      delete: (resource, params) =>
        mapOne(resource, base.delete(resource, params), params.meta?.locale),
      // The `delete` row action and the payment list's `mark_paid` field action are `resource`
      // actions; execute both against the fakerest store so the row really disappears / really
      // settles after confirming. `useCallAction` refreshes the list on success, so `mark_paid`
      // closes its own loop: the status chip flips to Paid and the button's `showQuery` then
      // hides it. Everything else is a stubbed success (the other habarico action extensions are
      // unused by these stories).
      callAction: async (resource, method, path, params) => {
        if (method === 'delete' && params?.id != null) {
          await base.delete(resource, {id: params.id, previousData: {id: params.id}});
        }
        if (path === 'mark_paid' && params?.id != null) {
          await base.update(resource, {
            id: params.id,
            data: {status: 'Paid', paid_on: new Date().toISOString().slice(0, 10)},
            previousData: {id: params.id},
          });
          return {data: {meta: {state: 'success', message: 'Payment marked as paid'}}};
        }
        return {data: {meta: {state: 'success', message: 'Done'}}};
      },
      // Backend export stub — a tiny CSV blob so the ExportButton flow (blob download) works in stories
      export: (resource, params) =>
        Promise.resolve({
          status: 200,
          blob: new Blob(['id\n1\n'], {type: 'text/csv'}),
          filename: `${resource.replace('/', '_')}.${params.format}`,
        }),
    } as ServiceDataProvider;
  };

// ----------------------------------------------------------------------------
// Mock ServiceAuthProvider — resolves auth immediately so the shell renders the resource
// view directly (no login screen); the extra service operations are stubbed.
// ----------------------------------------------------------------------------

const IDENTITY = {id: 1, fullName: 'Martha Newton', firstName: 'Martha', lastName: 'Newton'};

export const mockAuthProvider: ServiceAuthProvider = {
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  checkAuth: () => Promise.resolve(),
  checkError: () => Promise.resolve(),
  getPermissions: () => Promise.resolve(),
  getIdentity: () => Promise.resolve(IDENTITY),
  resetPassword: () => Promise.resolve(),
  setPassword: () => Promise.resolve(new Response()),
  isAuthenticated: () => true,
  updateIdentity: () => Promise.resolve(new Response()),
  changePassword: () => Promise.resolve(),
  verifyMfa: () => Promise.resolve(new Response()),
  requestMfaChallenge: () => Promise.resolve({} as never),
  getAuthHeaders: () => ({}),
};

export const PROPERTY_ENTRY = `/${PROPERTIES_RESOURCE}`;
