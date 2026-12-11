export interface BoutiqueBranch {
  id: string;
  cityId: 'manila' | 'cebu' | 'davao' | 'cdo';
  cityLabel: string;
  branchName: string;
  isMainBranch?: boolean;
  address: string;
  postalCode: string;
  hours: string;
  phone: string;
  mapsQuery: string;
}

export interface CityStoreGroup {
  id: 'manila' | 'cebu' | 'davao' | 'cdo';
  city: string;
  regionLabel: string;
  hubRate: number;
  estimatedDays: string;
  pin: { x: number; y: number };
  branches: BoutiqueBranch[];
}

export const CITY_STORES: CityStoreGroup[] = [
  {
    id: 'manila',
    city: 'Manila',
    regionLabel: 'Metro Manila · 3 Branches',
    hubRate: 50,
    estimatedDays: '1–2 business days',
    pin: { x: 112, y: 126 },
    branches: [
      {
        id: 'manila-moa',
        cityId: 'manila',
        cityLabel: 'Manila',
        branchName: 'SM Mall of Asia, Pasay (Main Branch)',
        isMainBranch: true,
        address:
          '2nd Level, North Main Mall, SM Mall of Asia, Seaside Blvd., Pasay City, Metro Manila',
        postalCode: '1300',
        hours: 'Daily · 10:00 AM – 10:00 PM',
        phone: '+63 (02) 8556-4190',
        mapsQuery: 'SM+Mall+of+Asia+Seaside+Blvd+Pasay+City+Metro+Manila',
      },
      {
        id: 'manila-cubao',
        cityId: 'manila',
        cityLabel: 'Manila',
        branchName: 'Cubao, Quezon City',
        address:
          'Ground Floor, Gateway Mall 2 Atrium, Araneta City, Cubao, Quezon City, Metro Manila',
        postalCode: '1109',
        hours: 'Daily · 10:00 AM – 9:00 PM',
        phone: '+63 (02) 8911-3420',
        mapsQuery: 'Gateway+Mall+2+Araneta+City+Cubao+Quezon+City+Metro+Manila',
      },
      {
        id: 'manila-makati',
        cityId: 'manila',
        cityLabel: 'Manila',
        branchName: 'Makati City',
        address:
          'Unit 102, Legazpi Courtyard, Rada St., Legazpi Village, Makati City, Metro Manila',
        postalCode: '1229',
        hours: 'Daily · 10:00 AM – 8:30 PM',
        phone: '+63 (02) 8818-7740',
        mapsQuery: 'Rada+St+Legazpi+Village+Makati+City+Metro+Manila',
      },
    ],
  },
  {
    id: 'cebu',
    city: 'Cebu',
    regionLabel: 'Visayas Heritage Boutique',
    hubRate: 150,
    estimatedDays: '2–3 business days',
    pin: { x: 156, y: 234 },
    branches: [
      {
        id: 'cebu-lahug',
        cityId: 'cebu',
        cityLabel: 'Cebu',
        branchName: "Bag-ay Sa'yo Gorordo Courtyard Studio",
        isMainBranch: true,
        address:
          'Unit 104, Gorordo Heritage Courtyard, Gorordo Ave., Lahug, Cebu City',
        postalCode: '6000',
        hours: 'Daily · 10:00 AM – 8:30 PM',
        phone: '+63 (032) 268-3410',
        mapsQuery: 'Gorordo+Ave+Lahug+Cebu+City+6000+Philippines',
      },
    ],
  },
  {
    id: 'davao',
    city: 'Davao',
    regionLabel: 'Mindanao Artisan Lounge',
    hubRate: 150,
    estimatedDays: '2–3 business days',
    pin: { x: 194, y: 318 },
    branches: [
      {
        id: 'davao-torres',
        cityId: 'davao',
        cityLabel: 'Davao',
        branchName: "Bag-ay Sa'yo Torres Artisan Store",
        isMainBranch: true,
        address:
          'Door 2, Torres Artisan Strip, F. Torres St., Poblacion District, Davao City',
        postalCode: '8000',
        hours: 'Daily · 10:00 AM – 8:00 PM',
        phone: '+63 (082) 294-7820',
        mapsQuery: 'F+Torres+St+Poblacion+District+Davao+City+8000+Philippines',
      },
    ],
  },
  {
    id: 'cdo',
    city: 'Cagayan de Oro',
    regionLabel: 'Northern Mindanao Studio',
    hubRate: 200,
    estimatedDays: '3–4 business days',
    pin: { x: 174, y: 290 },
    branches: [
      {
        id: 'cdo-limketkai',
        cityId: 'cdo',
        cityLabel: 'Cagayan de Oro',
        branchName: "Bag-ay Sa'yo Limketkai Craft Studio",
        isMainBranch: true,
        address:
          '2nd Level, Limketkai Heritage Wing, Limketkai Center, Lapasan, Cagayan de Oro',
        postalCode: '9000',
        hours: 'Daily · 10:00 AM – 9:00 PM',
        phone: '+63 (088) 856-5124',
        mapsQuery: 'Limketkai+Center+Lapasan+Cagayan+de+Oro+9000+Philippines',
      },
    ],
  },
];

export const ALL_BRANCHES: BoutiqueBranch[] = CITY_STORES.flatMap(
  (group) => group.branches
);

export interface DeliveryZoneOption {
  id: string;
  label: string;
  fee: number;
  eta: string;
  dispatchHub: string;
  keywords: string[];
}

export const DELIVERY_ZONES: DeliveryZoneOption[] = [
  {
    id: 'metro-manila',
    label: 'Manila Locations (MOA Pasay, Cubao QC, Makati & NCR)',
    fee: 50,
    eta: '1–2 business days',
    dispatchHub: 'Manila Main Branch (SM MOA, Pasay)',
    keywords: [
      'manila',
      'pasay',
      'moa',
      'mall of asia',
      'cubao',
      'quezon city',
      'makati',
      'bgc',
      'taguig',
      'pasig',
      'mandaluyong',
      'ortigas',
      'paranaque',
      'alabang',
      'muntinlupa',
      'marikina',
      'san juan',
      'caloocan',
      'las pinas',
      'valenzuela',
      'malabon',
      'navotas',
      'pateros',
      'ncr',
    ],
  },
  {
    id: 'provincial-luzon',
    label: 'Provincial Luzon',
    fee: 100,
    eta: '2–4 business days',
    dispatchHub: 'Manila Main Branch (SM MOA, Pasay)',
    keywords: [
      'cavite',
      'laguna',
      'batangas',
      'rizal',
      'bulacan',
      'pampanga',
      'clark',
      'angeles',
      'baguio',
      'ilocos',
      'vigan',
      'laoag',
      'bicol',
      'legazpi',
      'naga',
      'tarlac',
      'pangasinan',
      'zambales',
      'quezon',
      'palawan',
      'luzon',
    ],
  },
  {
    id: 'cebu-city',
    label: 'Cebu Locations (Metro Cebu)',
    fee: 150,
    eta: '2–3 business days',
    dispatchHub: 'Cebu Boutique Hub',
    keywords: ['cebu', 'lahug', 'mandaue', 'lapu-lapu', 'talisay'],
  },
  {
    id: 'davao-city',
    label: 'Davao Locations (Davao City)',
    fee: 150,
    eta: '2–3 business days',
    dispatchHub: 'Davao Artisan Hub',
    keywords: ['davao', 'bajada', 'toril', 'panacan', 'matina'],
  },
  {
    id: 'provincial-visayas',
    label: 'Provincial Visayas',
    fee: 175,
    eta: '3–5 business days',
    dispatchHub: 'Cebu Boutique Hub',
    keywords: [
      'iloilo',
      'bacolod',
      'negros',
      'bohol',
      'tagbilaran',
      'tacloban',
      'leyte',
      'samar',
      'capiz',
      'roxas',
      'aklan',
      'boracay',
      'dumaguete',
      'visayas',
    ],
  },
  {
    id: 'cdo-city',
    label: 'Cagayan de Oro (Mindanao)',
    fee: 200,
    eta: '3–4 business days',
    dispatchHub: 'Cagayan de Oro Studio',
    keywords: ['cagayan de oro', 'cdo', 'lapasan', 'limketkai', 'misamis oriental'],
  },
  {
    id: 'provincial-mindanao',
    label: 'Provincial Mindanao',
    fee: 220,
    eta: '4–6 business days',
    dispatchHub: 'Cagayan de Oro / Davao Hub',
    keywords: [
      'bukidnon',
      'malaybalay',
      'valencia',
      'iligan',
      'general santos',
      'gensan',
      'zamboanga',
      'butuan',
      'surigao',
      'cotabato',
      'tagum',
      'dipolog',
      'pagadian',
      'mindanao',
    ],
  },
];

export function detectDeliveryZoneFromAddress(address: string): DeliveryZoneOption | null {
  const normalized = address.trim().toLowerCase();
  if (!normalized) return null;
  for (const zone of DELIVERY_ZONES) {
    if (zone.keywords.some((kw) => normalized.includes(kw))) {
      return zone;
    }
  }
  return null;
}
