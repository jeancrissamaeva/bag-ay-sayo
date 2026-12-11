export type PhilippineRegion = 'luzon' | 'visayas' | 'mindanao';

export const PHILIPPINE_REGIONS: { id: PhilippineRegion; label: string }[] = [
  { id: 'luzon', label: 'Luzon' },
  { id: 'visayas', label: 'Visayas' },
  { id: 'mindanao', label: 'Mindanao' },
];

export interface ProvinceEntry {
  name: string;
  cities: string[];
}

export const PROVINCES_BY_REGION: Record<PhilippineRegion, ProvinceEntry[]> = {
  luzon: [
    {
      name: 'Metro Manila (NCR)',
      cities: [
        'Manila',
        'Pasay',
        'Quezon City',
        'Makati',
        'Taguig (BGC)',
        'Pasig',
        'Mandaluyong',
        'Parañaque',
        'Muntinlupa',
        'Las Piñas',
        'Marikina',
        'San Juan',
        'Caloocan',
        'Malabon',
        'Navotas',
        'Valenzuela',
        'Pateros',
      ],
    },
    {
      name: 'Cavite',
      cities: [
        'Bacoor',
        'Dasmariñas',
        'Imus',
        'Tagaytay',
        'General Trias',
        'Cavite City',
        'Trece Martires',
      ],
    },
    {
      name: 'Laguna',
      cities: [
        'Calamba',
        'Santa Rosa',
        'Biñan',
        'San Pablo',
        'Cabuyao',
        'San Pedro',
        'Los Baños',
      ],
    },
    {
      name: 'Rizal',
      cities: ['Antipolo', 'Cainta', 'Taytay', 'Binangonan', 'Rodriguez'],
    },
    {
      name: 'Bulacan',
      cities: [
        'Malolos',
        'Meycauayan',
        'San Jose del Monte',
        'Marilao',
        'Baliwag',
      ],
    },
    {
      name: 'Batangas',
      cities: ['Batangas City', 'Lipa', 'Tanauan', 'Santo Tomas', 'Nasugbu'],
    },
    {
      name: 'Pampanga',
      cities: ['San Fernando', 'Angeles City', 'Mabalacat'],
    },
    {
      name: 'Benguet',
      cities: ['Baguio City', 'La Trinidad'],
    },
    {
      name: 'Pangasinan',
      cities: ['Dagupan', 'Urdaneta', 'San Carlos', 'Alaminos'],
    },
    {
      name: 'Ilocos Norte',
      cities: ['Laoag', 'Batac'],
    },
    {
      name: 'Ilocos Sur',
      cities: ['Vigan', 'Candon'],
    },
    {
      name: 'Albay',
      cities: ['Legazpi', 'Tabaco', 'Ligao'],
    },
    {
      name: 'Camarines Sur',
      cities: ['Naga City', 'Iriga'],
    },
    {
      name: 'Palawan',
      cities: ['Puerto Princesa', 'Coron', 'El Nido'],
    },
  ],
  visayas: [
    {
      name: 'Cebu',
      cities: [
        'Cebu City',
        'Mandaue',
        'Lapu-Lapu',
        'Talisay',
        'Toledo',
        'Danao',
        'Carcar',
      ],
    },
    {
      name: 'Iloilo',
      cities: ['Iloilo City', 'Passi', 'Oton', 'Pavia'],
    },
    {
      name: 'Negros Occidental',
      cities: [
        'Bacolod',
        'Silay',
        'Talisay (Negros Occ.)',
        'Bago',
        'Kabankalan',
      ],
    },
    {
      name: 'Negros Oriental',
      cities: ['Dumaguete', 'Bais', 'Bayawan'],
    },
    {
      name: 'Bohol',
      cities: ['Tagbilaran', 'Panglao', 'Ubay'],
    },
    {
      name: 'Leyte',
      cities: ['Tacloban', 'Ormoc', 'Baybay', 'Palo'],
    },
    {
      name: 'Aklan',
      cities: ['Kalibo', 'Malay (Boracay)'],
    },
    {
      name: 'Capiz',
      cities: ['Roxas City'],
    },
  ],
  mindanao: [
    {
      name: 'Misamis Oriental',
      cities: [
        'Cagayan de Oro',
        'Gingoog',
        'El Salvador',
        'Tagoloan',
        'Villanueva',
      ],
    },
    {
      name: 'Davao del Sur',
      cities: ['Davao City', 'Digos', 'Santa Cruz'],
    },
    {
      name: 'Davao del Norte',
      cities: ['Tagum', 'Panabo', 'Samal (IGaCoS)'],
    },
    {
      name: 'Bukidnon',
      cities: ['Malaybalay', 'Valencia City', 'Manolo Fortich', 'Maramag'],
    },
    {
      name: 'Lanao del Norte',
      cities: ['Iligan City', 'Tubod'],
    },
    {
      name: 'South Cotabato',
      cities: ['General Santos', 'Koronadal', 'Polomolok'],
    },
    {
      name: 'Agusan del Norte',
      cities: ['Butuan', 'Cabadbaran'],
    },
    {
      name: 'Zamboanga del Sur',
      cities: ['Zamboanga City', 'Pagadian'],
    },
    {
      name: 'Surigao del Norte',
      cities: ['Surigao City', 'Dapa (Siargao)'],
    },
    {
      name: 'Misamis Occidental',
      cities: ['Ozamiz', 'Oroquieta', 'Tangub'],
    },
  ],
};

export function getProvincesForRegion(region: PhilippineRegion): ProvinceEntry[] {
  return PROVINCES_BY_REGION[region] ?? PROVINCES_BY_REGION.luzon;
}

export function getCitiesForProvince(
  region: PhilippineRegion,
  provinceName: string
): string[] {
  const provinces = getProvincesForRegion(region);
  const matched = provinces.find((p) => p.name === provinceName) ?? provinces[0];
  return matched?.cities ?? [];
}

export interface BoutiqueBranch {
  id: string;
  cityId: 'manila' | 'cebu' | 'davao' | 'cdo';
  region: PhilippineRegion;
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
  region: PhilippineRegion;
  city: string;
  regionLabel: string;
  estimatedDays: string;
  pin: { x: number; y: number };
  branches: BoutiqueBranch[];
}

export const CITY_STORES: CityStoreGroup[] = [
  {
    id: 'manila',
    region: 'luzon',
    city: 'Manila',
    regionLabel: 'Metro Manila · 3 Branches',
    estimatedDays: '1–3 business days',
    pin: { x: 112, y: 126 },
    branches: [
      {
        id: 'manila-moa',
        cityId: 'manila',
        region: 'luzon',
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
        region: 'luzon',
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
        region: 'luzon',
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
    region: 'visayas',
    city: 'Cebu',
    regionLabel: 'Visayas Heritage Boutique',
    estimatedDays: '2–4 business days',
    pin: { x: 156, y: 234 },
    branches: [
      {
        id: 'cebu-lahug',
        cityId: 'cebu',
        region: 'visayas',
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
    region: 'mindanao',
    city: 'Davao',
    regionLabel: 'Mindanao Artisan Lounge',
    estimatedDays: '3–4 business days',
    pin: { x: 194, y: 318 },
    branches: [
      {
        id: 'davao-torres',
        cityId: 'davao',
        region: 'mindanao',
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
    region: 'mindanao',
    city: 'Cagayan de Oro',
    regionLabel: 'Northern Mindanao Studio',
    estimatedDays: '3–5 business days',
    pin: { x: 174, y: 290 },
    branches: [
      {
        id: 'cdo-limketkai',
        cityId: 'cdo',
        region: 'mindanao',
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

const CITY_MATCHERS: Record<BoutiqueBranch['cityId'], string[]> = {
  manila: [
    'manila',
    'metro manila',
    'pasay',
    'quezon city',
    'qc',
    'cubao',
    'makati',
    'taguig',
    'bgc',
    'pasig',
    'mandaluyong',
    'ortigas',
    'paranaque',
    'para\u00f1aque',
    'alabang',
    'muntinlupa',
    'marikina',
    'san juan',
    'caloocan',
    'las pinas',
    'las pi\u00f1as',
    'valenzuela',
    'malabon',
    'navotas',
    'pateros',
    'ncr',
  ],
  cebu: ['cebu', 'cebu city', 'lahug', 'mandaue', 'lapu-lapu', 'lapu lapu', 'talisay'],
  davao: ['davao', 'davao city', 'bajada', 'toril', 'panacan', 'matina', 'poblacion'],
  cdo: ['cagayan de oro', 'cdo', 'lapasan', 'limketkai'],
};

export function formatRegionLabel(region: PhilippineRegion): string {
  if (region === 'luzon') return 'Luzon';
  if (region === 'visayas') return 'Visayas';
  return 'Mindanao';
}

export function getRegionDeliveryEta(
  region: PhilippineRegion,
  city?: string
): string {
  const normalizedCity = (city ?? '').trim().toLowerCase();
  if (region === 'luzon') return '1–3 business days';
  if (region === 'visayas') return '2–4 business days';
  if (
    CITY_MATCHERS.davao.some((kw) => normalizedCity.includes(kw)) ||
    normalizedCity.includes('tagum') ||
    normalizedCity.includes('digos') ||
    normalizedCity.includes('panabo') ||
    normalizedCity.includes('samal')
  ) {
    return '3–4 business days';
  }
  return '3–5 business days';
}

export function calculateBranchShippingFee(params: {
  branchId: string;
  customerRegion: PhilippineRegion;
  customerCity: string;
}): {
  fee: number;
  eta: string;
  routeLabel: string;
} {
  const branch = ALL_BRANCHES.find((b) => b.id === params.branchId) ?? ALL_BRANCHES[0];
  const normalizedCity = params.customerCity.trim().toLowerCase();
  const branchMatchers = CITY_MATCHERS[branch.cityId];
  const eta = getRegionDeliveryEta(params.customerRegion, params.customerCity);

  const isSameCity =
    branch.region === params.customerRegion &&
    normalizedCity.length > 0 &&
    branchMatchers.some((kw) => normalizedCity.includes(kw));

  if (isSameCity) {
    return {
      fee: 30,
      eta,
      routeLabel: `Local dispatch from ${branch.cityLabel} branch`,
    };
  }

  if (branch.region === params.customerRegion) {
    return {
      fee: 90,
      eta,
      routeLabel: `Intra-${formatRegionLabel(branch.region)} from ${branch.cityLabel} branch`,
    };
  }

  const isCrossArchipelago =
    (branch.region === 'luzon' && params.customerRegion === 'mindanao') ||
    (branch.region === 'mindanao' && params.customerRegion === 'luzon');

  if (isCrossArchipelago) {
    return {
      fee: 200,
      eta,
      routeLabel: `${formatRegionLabel(branch.region)} (${branch.cityLabel}) to ${formatRegionLabel(params.customerRegion)}`,
    };
  }

  return {
    fee: 150,
    eta,
    routeLabel: `${formatRegionLabel(branch.region)} (${branch.cityLabel}) to ${formatRegionLabel(params.customerRegion)}`,
  };
}
