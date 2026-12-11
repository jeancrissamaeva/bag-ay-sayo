import { motion, useReducedMotion } from 'motion/react';
import { CityStoreGroup } from '../data/locations';

interface PhilippinesMapProps {
  stores: CityStoreGroup[];
  activeId: CityStoreGroup['id'];
  onSelect: (id: CityStoreGroup['id']) => void;
}

type LatLon = [number, number];

// Geographic projection tuned for the Philippine Archipelago (4.5°N–21.2°N, 116.5°E–127.0°E)
function project([lat, lon]: LatLon): [number, number] {
  const x = 18 + ((lon - 116.5) / 10.6) * 304;
  const y = 20 + ((21.2 - lat) / 16.8) * 444;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

// Smooth closed coastline path using quadratic midpoint smoothing
function buildClosedCoastPath(coords: LatLon[]): string {
  const pts = coords.map(project);
  if (pts.length < 3) return '';
  const n = pts.length;
  const mid = (a: [number, number], b: [number, number]): [number, number] => [
    Number(((a[0] + b[0]) / 2).toFixed(1)),
    Number(((a[1] + b[1]) / 2).toFixed(1)),
  ];

  const start = mid(pts[n - 1], pts[0]);
  let d = `M ${start[0]},${start[1]}`;
  for (let i = 0; i < n; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const m = mid(curr, next);
    d += ` Q ${curr[0]},${curr[1]} ${m[0]},${m[1]}`;
  }
  return `${d} Z`;
}

// Open polyline helper for subtle cartographic mountain ridges / river accents
function buildOpenRidgePath(coords: LatLon[]): string {
  const pts = coords.map(project);
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i][0]},${pts[i][1]}`;
  }
  return d;
}

// Major & minor islands of the Philippine Archipelago (accurate lat/lon coordinates)
const ISLAND_POLYGONS: { id: string; coords: LatLon[]; primary?: boolean }[] = [
  // Batanes & Babuyan Group
  {
    id: 'batanes',
    coords: [
      [20.48, 121.95],
      [20.42, 122.02],
      [20.34, 121.96],
      [20.4, 121.88],
    ],
  },
  {
    id: 'calayan',
    coords: [
      [19.34, 121.42],
      [19.29, 121.54],
      [19.19, 121.48],
      [19.24, 121.37],
    ],
  },
  {
    id: 'camiguin-north',
    coords: [
      [18.96, 121.86],
      [18.91, 121.97],
      [18.82, 121.9],
      [18.88, 121.81],
    ],
  },
  // Luzon Mainland (detailed bays, peninsulas, gulfs)
  {
    id: 'luzon',
    primary: true,
    coords: [
      [18.58, 120.78], // Pagudpud
      [18.56, 121.24], // Claveria
      [18.36, 121.64], // Aparri
      [18.52, 122.14], // Cape Engano
      [17.82, 122.2], // Palanan Bay
      [17.08, 122.48], // Casiguran / Dilasag
      [16.36, 122.22], // Casiguran Peninsula
      [16.12, 121.92],
      [15.76, 121.58], // Baler Bay
      [15.32, 121.4], // Dingalan
      [14.76, 121.64], // Infanta
      [14.18, 121.74], // Lamon Bay / Atimonan
      [14.08, 122.28], // Calauag
      [14.28, 122.76], // Paracale
      [14.08, 123.02], // Daet
      [13.94, 123.36], // San Miguel Bay
      [13.86, 123.86], // Caramoan Peninsula
      [13.66, 123.9],
      [13.48, 123.56], // Lagonoy Gulf
      [13.16, 123.78], // Legazpi / Albay Gulf
      [12.96, 124.14], // Gubat
      [12.54, 124.08], // Matnog tip
      [12.88, 123.84], // Sorsogon / Donsol
      [13.02, 123.3], // Burias Pass
      [13.68, 122.86], // Ragay Gulf
      [13.88, 122.58],
      [13.22, 122.62], // Bondoc Peninsula east
      [13.2, 122.48], // Bondoc tip
      [13.62, 122.24], // Pitogo
      [13.92, 121.62], // Lucena / Tayabas Bay
      [13.68, 121.22], // Lobo
      [13.74, 121.02], // Batangas Bay
      [13.82, 120.62], // Calatagan
      [14.22, 120.72], // Cavite
      [14.58, 120.97], // Manila Bay east
      [14.78, 120.68], // Pampanga delta
      [14.42, 120.54], // Bataan Peninsula
      [14.82, 120.22], // Subic Bay
      [15.38, 119.94], // Iba / Zambales
      [16.06, 119.77], // Bolinao Cape
      [16.0, 120.22], // Lingayen Gulf
      [16.36, 120.32], // San Fernando La Union
      [17.08, 120.43], // Candon
      [17.57, 120.36], // Vigan
      [18.2, 120.52], // Laoag
    ],
  },
  // Polillo Island
  {
    id: 'polillo',
    coords: [
      [15.02, 121.92],
      [14.92, 122.06],
      [14.7, 121.98],
      [14.78, 121.84],
    ],
  },
  // Catanduanes
  {
    id: 'catanduanes',
    coords: [
      [14.08, 124.22],
      [13.94, 124.42],
      [13.58, 124.32],
      [13.64, 124.06],
    ],
  },
  // Marinduque
  {
    id: 'marinduque',
    coords: [
      [13.52, 121.94],
      [13.46, 122.12],
      [13.22, 122.04],
      [13.32, 121.82],
    ],
  },
  // Mindoro
  {
    id: 'mindoro',
    primary: true,
    coords: [
      [13.52, 120.96],
      [13.12, 121.48],
      [12.48, 121.48],
      [12.18, 121.34],
      [12.34, 121.02],
      [12.92, 120.76],
      [13.48, 120.42],
    ],
  },
  // Romblon / Tablas
  {
    id: 'tablas',
    coords: [
      [12.66, 122.12],
      [12.42, 122.14],
      [12.06, 122.0],
      [12.32, 121.94],
    ],
  },
  // Calamian / Busuanga
  {
    id: 'busuanga',
    coords: [
      [12.24, 119.95],
      [12.14, 120.3],
      [11.9, 120.24],
      [11.98, 119.86],
    ],
  },
  // Palawan Mainland
  {
    id: 'palawan',
    primary: true,
    coords: [
      [11.42, 119.48],
      [10.85, 119.62],
      [10.22, 119.34],
      [9.76, 118.78],
      [9.18, 118.28],
      [8.36, 117.34],
      [8.62, 117.16],
      [9.26, 117.88],
      [9.96, 118.54],
      [10.68, 119.14],
      [11.2, 119.36],
    ],
  },
  // Balabac
  {
    id: 'balabac',
    coords: [
      [8.02, 117.04],
      [7.84, 117.12],
      [7.82, 116.94],
      [8.0, 116.94],
    ],
  },
  // Masbate
  {
    id: 'masbate',
    coords: [
      [12.6, 123.38],
      [12.34, 123.64],
      [12.1, 123.98],
      [11.82, 124.04],
      [11.96, 123.72],
      [12.18, 123.5],
      [11.96, 123.22],
      [12.2, 123.16],
    ],
  },
  // Samar
  {
    id: 'samar',
    primary: true,
    coords: [
      [12.56, 124.46],
      [12.55, 125.24],
      [11.96, 125.48],
      [11.04, 125.78],
      [11.24, 125.18],
      [11.78, 124.88],
      [12.08, 124.56],
      [12.46, 124.28],
    ],
  },
  // Leyte
  {
    id: 'leyte',
    primary: true,
    coords: [
      [11.55, 124.48],
      [11.26, 125.02],
      [10.74, 125.02],
      [10.08, 125.24],
      [10.12, 124.84],
      [10.68, 124.78],
      [11.02, 124.58],
      [11.38, 124.34],
    ],
  },
  // Biliran
  {
    id: 'biliran',
    coords: [
      [11.68, 124.46],
      [11.6, 124.58],
      [11.46, 124.5],
      [11.54, 124.38],
    ],
  },
  // Panay
  {
    id: 'panay',
    primary: true,
    coords: [
      [11.92, 121.95],
      [11.64, 122.42],
      [11.58, 122.78],
      [11.45, 123.14],
      [10.7, 122.58],
      [10.42, 121.94],
      [11.06, 122.02],
      [11.66, 122.04],
    ],
  },
  // Guimaras
  {
    id: 'guimaras',
    coords: [
      [10.68, 122.64],
      [10.55, 122.7],
      [10.42, 122.56],
      [10.58, 122.48],
    ],
  },
  // Negros
  {
    id: 'negros',
    primary: true,
    coords: [
      [10.96, 123.42],
      [10.42, 123.42],
      [9.3, 123.3],
      [9.05, 123.0],
      [9.54, 122.44],
      [10.04, 122.78],
      [10.68, 122.94],
      [10.96, 123.1],
    ],
  },
  // Cebu
  {
    id: 'cebu',
    primary: true,
    coords: [
      [11.27, 124.02],
      [10.95, 124.04],
      [10.52, 124.02],
      [10.3, 123.92],
      [9.9, 123.62],
      [9.42, 123.34],
      [9.72, 123.34],
      [10.35, 123.63],
      [10.88, 123.85],
    ],
  },
  // Bohol
  {
    id: 'bohol',
    primary: true,
    coords: [
      [10.16, 124.16],
      [10.02, 124.56],
      [9.68, 124.5],
      [9.62, 124.0],
      [9.64, 123.84],
      [9.94, 123.9],
    ],
  },
  // Dinagat & Siargao
  {
    id: 'dinagat',
    coords: [
      [10.46, 125.62],
      [10.18, 125.68],
      [9.92, 125.58],
      [10.14, 125.5],
    ],
  },
  {
    id: 'siargao',
    coords: [
      [10.04, 126.06],
      [9.86, 126.16],
      [9.74, 126.04],
      [9.92, 125.96],
    ],
  },
  // Camiguin
  {
    id: 'camiguin',
    coords: [
      [9.24, 124.72],
      [9.16, 124.8],
      [9.1, 124.72],
      [9.18, 124.64],
    ],
  },
  // Mindanao Mainland (detailed peninsulas, bays & gulfs)
  {
    id: 'mindanao',
    primary: true,
    coords: [
      [9.79, 125.49], // Surigao
      [9.44, 126.02], // Cantilan
      [8.94, 126.32], // Lianga
      [8.18, 126.42], // Bislig
      [7.42, 126.58], // Baganga
      [6.92, 126.28], // Mati / Pujada
      [6.28, 126.19], // Cape San Agustin
      [6.85, 125.96], // Davao Gulf east
      [7.3, 125.72], // Tagum
      [7.16, 125.48], // Davao coast
      [6.74, 125.35], // Digos
      [5.94, 125.66], // Malita
      [5.38, 125.42], // Tinaca Point
      [5.98, 125.22], // Sarangani Bay
      [6.08, 125.14], // GenSan
      [5.88, 124.84], // Kiamba
      [6.44, 124.02], // Lebak
      [7.22, 124.22], // Cotabato
      [7.62, 123.94], // Illana Bay
      [7.82, 123.44], // Pagadian
      [7.44, 122.92], // Sibuguey Bay
      [7.04, 122.24], // Vitali
      [6.9, 122.06], // Zamboanga City
      [7.4, 121.92], // Siocon
      [7.96, 122.22], // Sindangan Bay
      [8.26, 122.96], // Liloy
      [8.58, 123.34], // Dipolog
      [8.14, 123.84], // Ozamiz / Panguil Bay
      [8.24, 124.24], // Iligan Bay
      [8.46, 124.64], // Macajalar Bay / Cagayan de Oro
      [8.86, 124.82], // Gingoog
      [8.96, 125.5], // Butuan Bay
      [9.42, 125.48], // Lake Mainit coast
    ],
  },
  // Sulu Archipelago: Basilan, Jolo, Tawi-Tawi
  {
    id: 'basilan',
    coords: [
      [6.7, 122.05],
      [6.52, 122.26],
      [6.4, 121.94],
      [6.64, 121.82],
    ],
  },
  {
    id: 'jolo',
    coords: [
      [6.06, 121.02],
      [6.02, 121.38],
      [5.88, 121.24],
      [5.94, 120.9],
    ],
  },
  {
    id: 'tawi-tawi',
    coords: [
      [5.22, 120.18],
      [5.12, 120.3],
      [4.96, 119.94],
      [5.12, 119.86],
    ],
  },
];

// Topographic mountain range spine lines for subtle cartographic texture
const TOPO_RIDGES: LatLon[][] = [
  // Cordillera & Sierra Madre (Luzon)
  [
    [18.2, 120.85],
    [17.3, 120.95],
    [16.4, 120.72],
  ],
  [
    [18.1, 122.02],
    [16.8, 122.15],
    [15.6, 121.45],
  ],
  // Mindanao Central & Eastern Cordillera
  [
    [8.2, 125.05],
    [7.4, 125.12],
    [6.98, 125.27],
  ],
  [
    [9.1, 125.95],
    [8.1, 126.15],
    [7.3, 126.28],
  ],
  // Palawan spine
  [
    [10.8, 119.35],
    [9.6, 118.45],
    [8.8, 117.65],
  ],
];

// Real city coordinates matching our projection
const CITY_COORDS: Record<CityStoreGroup['id'], LatLon> = {
  manila: [14.5995, 120.9842],
  cebu: [10.3157, 123.8854],
  cdo: [8.4542, 124.6319],
  davao: [7.1907, 125.4553],
};

// Latitude / longitude graticule markers
const LAT_LINES = [
  { lat: 20, label: '20°N' },
  { lat: 15, label: '15°N' },
  { lat: 10, label: '10°N' },
  { lat: 5, label: '5°N' },
];

const LON_LINES = [
  { lon: 118, label: '118°E' },
  { lon: 122, label: '122°E' },
  { lon: 126, label: '126°E' },
];

export function PhilippinesMap({
  stores,
  activeId,
  onSelect,
}: PhilippinesMapProps) {
  const prefersReducedMotion = useReducedMotion();
  const mnl = project(CITY_COORDS.manila);
  const ceb = project(CITY_COORDS.cebu);
  const cdo = project(CITY_COORDS.cdo);
  const dvo = project(CITY_COORDS.davao);

  return (
    <svg
      viewBox="0 0 340 484"
      className="h-[440px] w-full max-w-[400px] select-none sm:h-[510px] sm:max-w-[440px]"
      role="img"
      aria-label="Detailed map of Bag-ay Sa'yo boutiques in Manila, Cebu, Davao, and Cagayan de Oro"
    >
      <defs>
        {/* Warm archipelagic parchment gradient */}
        <linearGradient id="ph-land-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EAD6BA" />
          <stop offset="55%" stopColor="#E2C7A4" />
          <stop offset="100%" stopColor="#D8B68C" />
        </linearGradient>

        {/* Subtle ocean depth vignette */}
        <radialGradient id="ph-sea-grad" cx="52%" cy="50%" r="58%">
          <stop offset="0%" stopColor="#F9EEE0" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ECDAC2" stopOpacity="0.45" />
        </radialGradient>

        {/* Soft shoreline drop shadow */}
        <filter id="ph-island-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow
            dx="1.2"
            dy="2"
            stdDeviation="1.8"
            floodColor="#13294B"
            floodOpacity="0.14"
          />
        </filter>
      </defs>

      {/* Framed Maritime Chart Background */}
      <rect
        x="4"
        y="4"
        width="332"
        height="476"
        rx="2"
        fill="url(#ph-sea-grad)"
        stroke="#13294B"
        strokeOpacity="0.14"
        strokeWidth="1"
      />
      <rect
        x="9"
        y="9"
        width="322"
        height="466"
        rx="1"
        fill="none"
        stroke="#C98B5B"
        strokeOpacity="0.22"
        strokeWidth="0.7"
      />

      {/* Cartographic Latitude & Longitude Graticule */}
      <g>
        {LAT_LINES.map(({ lat, label }) => {
          const [, y] = project([lat, 120]);
          return (
            <g key={label}>
              <line
                x1="10"
                y1={y}
                x2="330"
                y2={y}
                stroke="#13294B"
                strokeOpacity="0.07"
                strokeWidth="0.7"
                strokeDasharray="2 3"
              />
              <text
                x="14"
                y={y - 3}
                fill="#13294B"
                fillOpacity="0.34"
                fontSize="7"
                letterSpacing="0.06em"
              >
                {label}
              </text>
            </g>
          );
        })}
        {LON_LINES.map(({ lon, label }) => {
          const [x] = project([15, lon]);
          return (
            <g key={label}>
              <line
                x1={x}
                y1="10"
                x2={x}
                y2="474"
                stroke="#13294B"
                strokeOpacity="0.07"
                strokeWidth="0.7"
                strokeDasharray="2 3"
              />
              <text
                x={x + 3}
                y="20"
                fill="#13294B"
                fillOpacity="0.34"
                fontSize="7"
                letterSpacing="0.06em"
              >
                {label}
              </text>
            </g>
          );
        })}
      </g>

      {/* Subtle Sea Basin Typography */}
      <g
        fill="#13294B"
        fillOpacity="0.34"
        fontSize="7"
        fontStyle="italic"
        letterSpacing="0.14em"
        style={{ fontFamily: 'var(--font-serif)' }}
      >
        <text x="20" y="148">
          WEST PHILIPPINE SEA
        </text>
        <text x="226" y="148">
          PHILIPPINE SEA
        </text>
        <text x="82" y="376">
          SULU SEA
        </text>
        <text x="172" y="458">
          CELEBES SEA
        </text>
      </g>

      {/* Coastal Bathymetric Contour Halo around Islands */}
      <g opacity="0.32">
        {ISLAND_POLYGONS.filter((isl) => isl.primary).map((isl) => (
          <path
            key={`${isl.id}-halo`}
            d={buildClosedCoastPath(isl.coords)}
            fill="none"
            stroke="#C98B5B"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* Detailed Philippine Archipelago Landmasses */}
      <g filter="url(#ph-island-shadow)">
        {ISLAND_POLYGONS.map((isl) => (
          <path
            key={isl.id}
            d={buildClosedCoastPath(isl.coords)}
            fill="url(#ph-land-grad)"
            stroke="#13294B"
            strokeOpacity="0.52"
            strokeWidth={isl.primary ? '1.05' : '0.85'}
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* Subtle Cartographic Mountain Spine Ridges */}
      <g fill="none" stroke="#9D6B43" strokeOpacity="0.32" strokeWidth="0.9" strokeLinecap="round">
        {TOPO_RIDGES.map((ridge, idx) => (
          <path key={idx} d={buildOpenRidgePath(ridge)} strokeDasharray="2 2.5" />
        ))}
      </g>

      {/* Shipping & Courier Route Arcs Connecting All 4 Hubs */}
      <g fill="none">
        {/* Manila -> Cebu */}
        <path
          d={`M ${mnl[0]},${mnl[1]} Q ${(mnl[0] + ceb[0]) / 2 + 16},${
            (mnl[1] + ceb[1]) / 2 - 12
          } ${ceb[0]},${ceb[1]}`}
          stroke="#C98B5B"
          strokeWidth="1.25"
          strokeDasharray="3 3"
          strokeOpacity="0.72"
        />
        {/* Cebu -> Cagayan de Oro */}
        <path
          d={`M ${ceb[0]},${ceb[1]} Q ${(ceb[0] + cdo[0]) / 2 + 8},${
            (ceb[1] + cdo[1]) / 2
          } ${cdo[0]},${cdo[1]}`}
          stroke="#C98B5B"
          strokeWidth="1.25"
          strokeDasharray="3 3"
          strokeOpacity="0.72"
        />
        {/* Cagayan de Oro -> Davao */}
        <path
          d={`M ${cdo[0]},${cdo[1]} Q ${(cdo[0] + dvo[0]) / 2 - 8},${
            (cdo[1] + dvo[1]) / 2 + 6
          } ${dvo[0]},${dvo[1]}`}
          stroke="#C98B5B"
          strokeWidth="1.25"
          strokeDasharray="3 3"
          strokeOpacity="0.72"
        />
        {/* Manila -> Davao Direct Trunk */}
        <path
          d={`M ${mnl[0]},${mnl[1]} Q ${mnl[0] - 26},${
            (mnl[1] + dvo[1]) / 2 + 10
          } ${dvo[0]},${dvo[1]}`}
          stroke="#13294B"
          strokeWidth="0.9"
          strokeDasharray="2 4"
          strokeOpacity="0.28"
        />
      </g>

      {/* Filipino Sun Compass Rose (Bottom-Left) */}
      <g transform="translate(52, 424)" aria-hidden="true">
        <circle
          cx="0"
          cy="0"
          r="19"
          fill="#F9EEE0"
          fillOpacity="0.65"
          stroke="#13294B"
          strokeOpacity="0.25"
          strokeWidth="0.8"
        />
        <circle
          cx="0"
          cy="0"
          r="14"
          fill="none"
          stroke="#C98B5B"
          strokeOpacity="0.45"
          strokeWidth="0.6"
        />
        {/* 8 Sunburst Rays */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="-6"
            x2="0"
            y2={deg % 90 === 0 ? '-16.5' : '-12.5'}
            stroke={deg === 0 ? '#13294B' : '#C98B5B'}
            strokeWidth={deg === 0 ? '1.3' : '0.9'}
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="3" fill="#F2B134" stroke="#13294B" strokeWidth="0.8" />
        <text
          x="0"
          y="-22"
          textAnchor="middle"
          fill="#13294B"
          fillOpacity="0.65"
          fontSize="7"
          fontWeight="600"
          letterSpacing="0.08em"
        >
          N
        </text>
      </g>

      {/* Interactive Store Location Pins */}
      {stores.map((loc) => {
        const selected = loc.id === activeId;
        const [cx, cy] = project(CITY_COORDS[loc.id]);

        // Position labels cleanly without clipping islands or overlapping neighbors
        const labelOffset =
          loc.id === 'manila'
            ? { dx: -11, dy: 4, anchor: 'end' as const }
            : loc.id === 'cdo'
              ? { dx: -11, dy: 3, anchor: 'end' as const }
              : { dx: 11, dy: 4, anchor: 'start' as const };

        return (
          <g
            key={loc.id}
            role="button"
            tabIndex={0}
            aria-label={`Select ${loc.city} boutique`}
            className="cursor-pointer focus:outline-none"
            onClick={() => onSelect(loc.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(loc.id);
              }
            }}
          >
            {/* Invisible wider hit target for easy tapping */}
            <circle cx={cx} cy={cy} r="18" fill="transparent" />

            {/* Outer active halo */}
            {selected && (
              <>
                {!prefersReducedMotion && (
                  <motion.circle
                    cx={cx}
                    cy={cy}
                    r="11"
                    fill="none"
                    stroke="#F2B134"
                    strokeWidth="1.3"
                    initial={{ scale: 0.9, opacity: 0.8 }}
                    animate={{ scale: 1.55, opacity: 0 }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      ease: 'easeOut',
                    }}
                    style={{ transformOrigin: `${cx}px ${cy}px` }}
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r="13.5"
                  fill="#F2B134"
                  fillOpacity="0.28"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r="9"
                  fill="none"
                  stroke="#F2B134"
                  strokeWidth="1.2"
                  strokeOpacity="0.85"
                />
              </>
            )}

            {/* Main City Pin */}
            <circle
              cx={cx}
              cy={cy}
              r={selected ? '5.5' : '4.2'}
              fill={selected ? '#13294B' : '#C98B5B'}
              stroke="#F9EEE0"
              strokeWidth="1.8"
            />
            {selected && <circle cx={cx} cy={cy} r="1.8" fill="#F2B134" />}

            {/* Crisp Editorial City Label with subtle parchment pill backdrop */}
            <text
              x={cx + labelOffset.dx}
              y={cy + labelOffset.dy}
              textAnchor={labelOffset.anchor}
              fill="#F9EEE0"
              stroke="#F9EEE0"
              strokeWidth="3.2"
              strokeLinejoin="round"
              fontSize={selected ? '10.5' : '9.5'}
              fontWeight={selected ? '600' : '500'}
            >
              {loc.city === 'Cagayan de Oro' ? 'Cagayan de Oro' : loc.city}
            </text>
            <text
              x={cx + labelOffset.dx}
              y={cy + labelOffset.dy}
              textAnchor={labelOffset.anchor}
              fill={selected ? '#13294B' : '#13294B'}
              fillOpacity={selected ? '1' : '0.82'}
              fontSize={selected ? '10.5' : '9.5'}
              fontWeight={selected ? '600' : '500'}
            >
              {loc.city === 'Cagayan de Oro' ? 'Cagayan de Oro' : loc.city}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
