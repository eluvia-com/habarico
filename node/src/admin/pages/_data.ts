import fakeDataProvider from 'ra-data-fakerest';
import type {DataProvider} from 'react-admin';

/**
 * Story-support fixtures for the admin-layer page harness (HAB-668). Standalone — the admin
 * stories deliberately keep their own data set (they do not share `design/pages`' mock), so the
 * layer's "React Admin runs on its own" test stays self-contained. Seeds an in-memory
 * `ra-data-fakerest` data provider with two resources: `properties` and their `owners`.
 */

export type Owner = {
  id: number;
  title_before: string;
  first_name: string;
  surname: string;
  title_after: string;
  full_name: string;
  email: string;
  phone: string;
};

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
  // edit-form fields
  residential: boolean;
  unit_number: string;
  floor_number: number;
  floor_count: number;
  barrier_free: boolean;
  heating: string;
  note: string;
};

export const OWNERS: Owner[] = [
  {
    id: 1,
    title_before: '',
    first_name: 'James',
    surname: 'Dawson',
    title_after: '',
    full_name: 'James Dawson',
    email: 'james.dawson@example.com',
    phone: '+1 503 555 0111',
  },
  {
    id: 2,
    title_before: '',
    first_name: 'Emma',
    surname: 'Vaughan',
    title_after: '',
    full_name: 'Emma Vaughan',
    email: 'emma.v@example.com',
    phone: '+1 503 555 0122',
  },
  {
    id: 3,
    title_before: '',
    first_name: 'Grace',
    surname: 'Bennett',
    title_after: '',
    full_name: 'Grace Bennett',
    email: 'grace.b@example.com',
    phone: '+1 503 555 0133',
  },
  {
    id: 4,
    title_before: 'Dr.',
    first_name: 'John',
    surname: 'Marsh',
    title_after: '',
    full_name: 'Dr. John Marsh',
    email: 'john.marsh@example.com',
    phone: '+1 503 555 0144',
  },
  {
    id: 5,
    title_before: '',
    first_name: 'Michael',
    surname: 'Burns',
    title_after: '',
    full_name: 'Michael Burns',
    email: 'm.burns@example.com',
    phone: '+1 503 555 0155',
  },
  {
    id: 6,
    title_before: '',
    first_name: 'Paige',
    surname: 'Newman',
    title_after: '',
    full_name: 'Paige Newman',
    email: 'paige.n@example.com',
    phone: '+1 503 555 0166',
  },
];

export const PROPERTIES: Property[] = [
  {
    id: 1,
    type: 'Flat',
    address: '578 Kingsley Avenue, Portland – Sellwood',
    layout: '1 bedroom',
    area: 52,
    owner_id: 1,
    involvement: 'let / manage',
    complete: true,
    active: true,
    residential: true,
    unit_number: '3C',
    floor_number: 3,
    floor_count: 6,
    barrier_free: false,
    heating: 'District',
    note: '',
  },
  {
    id: 2,
    type: 'House',
    address: '841 Carver Road, Newberg',
    layout: '4 bedrooms',
    area: 180,
    owner_id: 2,
    involvement: 'let / manage',
    complete: true,
    active: true,
    residential: true,
    unit_number: '841',
    floor_number: 1,
    floor_count: 2,
    barrier_free: false,
    heating: 'Central',
    note: '',
  },
  {
    id: 3,
    type: 'Flat',
    address: '2670 Barlow Street, Portland – Sellwood',
    layout: '1 bedroom',
    area: 48,
    owner_id: 3,
    involvement: 'manage',
    complete: false,
    active: true,
    residential: true,
    unit_number: '2B',
    floor_number: 2,
    floor_count: 5,
    barrier_free: false,
    heating: 'District',
    note: 'Profile incomplete.',
  },
  {
    id: 4,
    type: 'Flat',
    address: '3025 Vernon Street, Portland – Sellwood',
    layout: '2 bedrooms',
    area: 55,
    owner_id: 4,
    involvement: 'let / manage',
    complete: true,
    active: true,
    residential: true,
    unit_number: '4A',
    floor_number: 4,
    floor_count: 8,
    barrier_free: true,
    heating: 'District',
    note: '',
  },
  {
    id: 5,
    type: 'Land',
    address: '2125 Chester Road, Portland – East',
    layout: '—',
    area: 640,
    owner_id: 5,
    involvement: 'manage',
    complete: true,
    active: false,
    residential: false,
    unit_number: '27',
    floor_number: 0,
    floor_count: 0,
    barrier_free: false,
    heating: 'None',
    note: 'Inactive.',
  },
  {
    id: 6,
    type: 'Flat',
    address: '719 Blake Street, Portland – Laurelhurst',
    layout: 'Studio',
    area: 38,
    owner_id: 6,
    involvement: 'let / manage',
    complete: true,
    active: true,
    residential: true,
    unit_number: '1D',
    floor_number: 1,
    floor_count: 4,
    barrier_free: false,
    heating: 'Local',
    note: '',
  },
  {
    id: 7,
    type: 'Apartment',
    address: '210 Sheridan Avenue, Portland – South Waterfront',
    layout: '2 bedrooms',
    area: 76,
    owner_id: 4,
    involvement: 'let / manage',
    complete: false,
    active: true,
    residential: true,
    unit_number: '5A',
    floor_number: 5,
    floor_count: 6,
    barrier_free: true,
    heating: 'District',
    note: '',
  },
  {
    id: 8,
    type: 'Flat',
    address: '5680 Jansen Street, Portland – North',
    layout: '1 bedroom',
    area: 46,
    owner_id: 5,
    involvement: 'let / manage',
    complete: true,
    active: true,
    residential: true,
    unit_number: '2F',
    floor_number: 2,
    floor_count: 7,
    barrier_free: false,
    heating: 'District',
    note: '',
  },
];

export const PROPERTY_TYPES = ['Flat', 'House', 'Apartment', 'Land'];
export const INVOLVEMENTS = ['let / manage', 'manage', 'let'];
export const HEATING_OPTIONS = ['District', 'Central', 'Local', 'None'];
export const PROPERTY_LAYOUTS = [
  'Studio',
  '1 bedroom',
  '2 bedrooms',
  '3 bedrooms',
  '4 bedrooms',
  '—',
];

/**
 * Fresh in-memory data provider seeded with the fixtures above. Created per shell mount so each
 * story starts from a clean, isolated data set (edits in one story never bleed into another).
 */
export const createFakeDataProvider = (): DataProvider =>
  fakeDataProvider(
    {
      properties: PROPERTIES.map((property) => ({...property})),
      owners: OWNERS.map((owner) => ({...owner})),
    },
    false
  );
