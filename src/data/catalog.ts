export interface HeroSlide {
  id: number;
  headlineLines: [string, string, string];
  productTitle: string;
  description: string;
  secondaryLine?: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  showFullFrame?: boolean;
  isCutout?: boolean;
  linkedProductId: string;
}

export type CollectionCategory =
  | 'all'
  | 'charms-tags'
  | 'everyday'
  | 'work-travel'
  | 'womens'
  | 'mens';

export interface BagProduct {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<CollectionCategory, 'all'>[];
  categoryLabel: string;
  price: number;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  showFullFrame?: boolean;
  isCutout?: boolean;
  materials: string;
  dimensions: string;
  craftedBy: string;
  story: string;
  supportsMonogram: boolean;
  variants?: string[];
  releaseOrder: number;
  popularityScore: number;
}

export const OFFICIAL_TAGLINE = 'Made to be carried your way.';
export const SUPPORTIVE_TAGLINE = 'Carry what suits you.';
export const FREE_CHARM_THRESHOLD = 1000;
export const DISCOUNT_THRESHOLD = 2000;
export const DISCOUNT_RATE = 0.3;
export const CHARM_CHOICES = [
  '01. Sinag Link Charm Chain',
  '02. Woven Palm Leaf Star Charm',
  '03. Artisanal Abaniko Tassel Charm',
] as const;

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    headlineLines: ['CARRY', 'YOUR', 'STORY'],
    productTitle: 'Tala Structured Satchel Bag',
    description: 'Our signature Midnight Navy & Tan leather satchel crowned with a Philippine sun turn-lock.',
    secondaryLine: 'Carry what suits you.',
    image: './assets/aistudio/Tala_Structured_Satchel_Bag_935a3f23.jpeg',
    imageAlt:
      'Tala Structured Satchel Bag in Midnight Navy leather with Leather Tan handles, brass Philippine sun turn-lock, and embossed key bell on sunlit travertine',
    isCutout: false,
    linkedProductId: 'tala-structured-satchel',
  },
  {
    id: 2,
    headlineLines: ['MADE', 'FOR', 'EVERY DAY'],
    productTitle: 'Mayumi Tote Bag',
    description: 'Supple Leather Tan hide paired with breathable rattan solihiya side panels and Capiz accents.',
    secondaryLine: 'Carry what suits you.',
    image: './assets/aistudio/Mayumi_Tote_Bag_c04a7859.jpeg',
    imageAlt:
      'Mayumi Tote Bag in supple Leather Tan with woven rattan side gussets, sun clasp, and hanging Capiz shell discs',
    isCutout: false,
    linkedProductId: 'mayumi-tote-bag',
  },
  {
    id: 3,
    headlineLines: ['CRAFTED', 'TO GO', 'FURTHER'],
    productTitle: 'Habi Satchel Bag',
    description: 'Charcoal full-grain leather with hand-braided Leather Tan trim and dual woven solihiya pockets.',
    secondaryLine: 'Carry what suits you.',
    image: './assets/aistudio/Habi_Satchel_Bag_79ea9537.jpeg',
    imageAlt:
      'Habi Satchel Bag in deep charcoal leather with braided Leather Tan piping and dual woven solihiya front pockets beside capiz shell windows',
    isCutout: false,
    linkedProductId: 'habi-satchel-bag',
  },
  {
    id: 4,
    headlineLines: ['A LITTLE', 'MORE', 'YOU'],
    productTitle: 'Marilag Tote Bag',
    description: 'Quilted rose-blush leather inspired by sunlit ancestral Capiz shell windows.',
    secondaryLine: 'Carry what suits you.',
    image: './assets/aistudio/Marilag_Tote_Bag_2b39326e.jpeg',
    imageAlt:
      'Marilag Tote Bag in soft rose leather with quilted sides, luminous Capiz shell windowpanes, and cascading shell charm',
    isCutout: false,
    linkedProductId: 'marilag-tote-bag',
  },
  {
    id: 5,
    headlineLines: ['WOVEN', 'WITH', 'HERITAGE'],
    productTitle: 'Habi Tote Bag',
    description: 'Open-weave rattan solihiya framed in Leather Tan with reinforced Midnight Navy star corners.',
    secondaryLine: 'Carry what suits you.',
    image: './assets/aistudio/Habi_Tote_Bag_b3fc5a57.jpeg',
    imageAlt:
      'Habi Tote Bag featuring open-weave solihiya cane framed in Leather Tan with Midnight Navy star corners, personalized tag, and palm charm on travertine table',
    isCutout: false,
    linkedProductId: 'habi-tote-bag',
  },
];

export const PRODUCTS: BagProduct[] = [
  {
    id: 'personalized-leather-tag',
    name: 'Personalized Leather Bag Tag',
    subtitle: 'Custom Blind-Debossed Tag',
    category: ['charms-tags'],
    categoryLabel: 'Bag Tags · Personalized',
    price: 200,
    image: './assets/aistudio/Personalized_Bag_Tags_6abd0118.jpeg',
    imageAlt:
      'Personalized leather luggage tags in Tan, Olive, Midnight Navy, Sand, and Oxblood with custom embossed names',
    isCutout: false,
    materials: 'Full-grain cowhide leather, antique brass buckle strap',
    dimensions: '11.5 cm H × 6.5 cm W',
    craftedBy: 'Local leather stamping & cutting workshop',
    story:
      'Hand-cut and individually blind-debossed by our local leatherworkers so your everyday bag carries your name, initials, or title with quiet pride.',
    supportsMonogram: true,
    variants: [
      'Leather Tan',
      'Midnight Navy',
      'Olive',
      'Warm Sand',
      'Oxblood',
      'Marilag Pink',
      'Manila Blue',
    ],
    releaseOrder: 7,
    popularityScore: 91,
  },
  {
    id: 'filipino-inspired-charms',
    name: 'Filipino-Inspired Bag Charms',
    subtitle: 'Sun Chain, Palm Star & Tassel',
    category: ['charms-tags'],
    categoryLabel: 'Charms · Free on ₱1,000+ Orders',
    price: 250,
    image: './assets/aistudio/Bag_Charms_9d75c585.jpeg',
    imageAlt:
      'Collection of Filipino-inspired charms including brass sunburst link chain, woven palm leaf star, and artisanal woven tassel',
    isCutout: false,
    materials: 'Cast antique brass, natural buri palm leaf, hand-spun cotton tassel',
    dimensions: 'Assorted 10 cm – 24 cm clip-on accents',
    craftedBy: 'Provincial palm weavers & metal casters',
    story:
      'Choose from the Sinag Link Charm Chain, Woven Palm Leaf Star, or Artisanal Abaniko Tassel—crafted by Filipino makers and included free with every ₱1,000+ purchase.',
    supportsMonogram: false,
    variants: [
      '01. Sinag Link Charm Chain',
      '02. Woven Palm Leaf Star Charm',
      '03. Artisanal Abaniko Tassel Charm',
    ],
    releaseOrder: 12,
    popularityScore: 68,
  },
  {
    id: 'liham-envelope-clutch',
    name: 'Liham Envelope Clutch',
    subtitle: 'Capiz & Woven Leather Folio',
    category: ['everyday', 'womens'],
    categoryLabel: 'Clutches · Starting Bag Piece',
    price: 300,
    image: './assets/aistudio/Liham_Envelope_Clutch_449d762a.jpeg',
    imageAlt:
      'Liham Envelope Clutches in espresso, tan, and cream leather featuring inlaid Capiz shell mosaic and hand-braided piping',
    materials: 'Hand-inlaid Capiz shell mosaic, woven leather & solihiya cane body',
    dimensions: '25 cm W × 14 cm H × 3 cm D',
    craftedBy: 'Capiz shell artisans & local leather stitchers',
    story:
      'Our most accessible everyday bag starting at ₱300—named after handwritten letters folded with care, pairing luminous Capiz shell tiles with hand-laced borders.',
    supportsMonogram: true,
    variants: ['Espresso Capiz', 'Leather Tan Lattice', 'Cream Solihiya'],
    releaseOrder: 3,
    popularityScore: 96,
  },
  {
    id: 'mayumi-tote-bag',
    name: 'Mayumi Tote Bag',
    subtitle: 'Everyday Leather & Solihiya',
    category: ['everyday', 'womens'],
    categoryLabel: 'Totes · Tan Leather & Solihiya',
    price: 450,
    image: './assets/aistudio/Mayumi_Tote_Bag_c04a7859.jpeg',
    imageAlt:
      'Mayumi Tote Bag in supple Leather Tan with woven rattan side gussets, sun clasp, and hanging Capiz shell discs',
    materials: 'Pebbled Leather Tan cowhide, rattan solihiya side panels, Capiz charm',
    dimensions: '34 cm W × 27 cm H × 13 cm D',
    craftedBy: 'Local leather workshops & rattan weavers',
    story:
      'Soft-structured for daily commutes yet polished enough for meetings, finished with twin Capiz disc drops and a brass sun clasp.',
    supportsMonogram: true,
    releaseOrder: 5,
    popularityScore: 89,
  },
  {
    id: 'sampaguita-bucket-bag',
    name: 'Sampaguita Drawstring Bucket',
    subtitle: 'Everyday Shoulder Silhouette',
    category: ['everyday', 'womens'],
    categoryLabel: 'Shoulder Bags · Pandan & Navy Leather',
    price: 490,
    image: './assets/aistudio/Sampaguita_Drawstring__Bucket_Bag_a855495d.jpeg',
    imageAlt:
      'Sampaguita Drawstring Bucket Bag in woven pandan and Midnight Navy pebbled leather with brass sampaguita charms',
    materials: 'Tightly plaited pandan weave, Midnight Navy leather, antique brass charms',
    dimensions: '24 cm W × 26 cm H × 16 cm D',
    craftedBy: 'Bicol pandan weavers & local leather finishers',
    story:
      'Crowned with twin antique-brass Sampaguita blossom tips on the drawstring cord—lightweight, roomy, and built for everyday errands.',
    supportsMonogram: true,
    releaseOrder: 6,
    popularityScore: 86,
  },
  {
    id: 'marilag-tote-bag',
    name: 'Marilag Tote Bag',
    subtitle: 'Quilted Capiz Grid Carryall',
    category: ['everyday', 'womens'],
    categoryLabel: 'Totes · Quilted Hide & Capiz',
    price: 520,
    image: './assets/aistudio/Marilag_Tote_Bag_2b39326e.jpeg',
    imageAlt:
      'Marilag Tote Bag in soft rose leather with quilted sides, luminous Capiz shell windowpanes, and cascading shell charm',
    materials: 'Quilted pebble leather, natural Capiz windowpane lattice, brass hardware',
    dimensions: '35 cm W × 26 cm H × 12 cm D',
    craftedBy: 'Capiz inlay artisans & bag makers',
    story:
      'Inspired by sunlit capiz windows of ancestral Filipino homes, framing luminous shell squares in gentle quilted comfort.',
    supportsMonogram: true,
    releaseOrder: 13,
    popularityScore: 88,
  },
  {
    id: 'sinag-saddle-crossbody',
    name: 'Sinag Solihiya Saddle Bag',
    subtitle: 'Sunburst Clasp Crossbody',
    category: ['everyday', 'womens'],
    categoryLabel: 'Crossbody · Ivory Leather & Solihiya',
    price: 550,
    image: './assets/aistudio/Sinag_Solihiya_Saddle_Crossbody_Bag_8880f845.jpeg',
    imageAlt:
      'Sinag Solihiya Saddle Bag with hand-braided Midnight Navy and Leather Tan trim and brass sunburst clasp',
    materials: 'Pebbled ivory cowhide, woven cane front, braided navy-tan lacing',
    dimensions: '23 cm W × 19 cm H × 8 cm D',
    craftedBy: 'Rattan solihiya weavers & braided leather artisans',
    story:
      'Anchored by a custom-cast Philippine sunburst clasp with delicate moving disc charms, framed by hand-laced leather trim.',
    supportsMonogram: true,
    releaseOrder: 8,
    popularityScore: 76,
  },
  {
    id: 'habi-tote-bag',
    name: 'Habi Tote Bag',
    subtitle: 'Solihiya & Tan Heritage Tote',
    category: ['everyday', 'work-travel', 'womens'],
    categoryLabel: 'Totes · Solihiya & Leather Tan',
    price: 590,
    image: './assets/aistudio/Habi_Tote_Bag_b3fc5a57.jpeg',
    imageAlt:
      'Habi Tote Bag crafted from open rattan solihiya and Leather Tan hide with Midnight Navy reinforced corners and sun medallion',
    isCutout: false,
    materials: 'Open-weave rattan solihiya, Leather Tan frame, Midnight Navy corner guards',
    dimensions: '35 cm W × 27 cm H × 13 cm D',
    craftedBy: 'Cane weavers & Marikina-trained stitchers',
    story:
      'Named after the Filipino word for weave, Habi unites airy solihiya cane with reinforced Midnight Navy leather corners built to stand tall on any desk.',
    supportsMonogram: true,
    releaseOrder: 4,
    popularityScore: 94,
  },
  {
    id: 'capiz-solihiya-tote',
    name: 'Capiz Solihiya Tote Bag',
    subtitle: 'Coastal Mosaic Edition',
    category: ['everyday', 'womens'],
    categoryLabel: 'Totes · Capiz Shell & Solihiya',
    price: 650,
    image: './assets/aistudio/Capiz_Solihiya_Tote_Bag_8e5e5483.jpeg',
    imageAlt:
      'Capiz Solihiya Tote Bag with hexagonal mother-of-pearl inlay, cane sides, and Leather Tan straps',
    materials: 'Natural rattan solihiya, iridescent Capiz shell panel, Leather Tan straps',
    dimensions: '36 cm W × 28 cm H × 13 cm D',
    craftedBy: 'Visayan shell artisans & rattan weavers',
    story:
      'Translucent Philippine Capiz shell tiles meet classic solihiya cane weaving, framed in warm Leather Tan with a detachable Capiz charm.',
    supportsMonogram: true,
    releaseOrder: 11,
    popularityScore: 79,
  },
  {
    id: 'diwata-solihiya-satchel',
    name: 'Diwata Solihiya Satchel',
    subtitle: 'Botanical Top-Handle',
    category: ['everyday', 'womens'],
    categoryLabel: 'Satchels · Forest Leather & Cane',
    price: 690,
    image: './assets/aistudio/Diwata_Solihiya_Satchel_Bag_644c009a.jpeg',
    imageAlt:
      'Diwata Solihiya Satchel Bag in deep botanical green leather and open woven rattan cane with brass lock',
    materials: 'Deep botanical green leather, open rattan solihiya panels, brass push-lock',
    dimensions: '26 cm W × 20 cm H × 11 cm D',
    craftedBy: 'Provincial cane weavers & local bag makers',
    story:
      'Structured architectural lines soften through breathable rattan solihiya windows, finished with a detachable strap for hands-free ease.',
    supportsMonogram: true,
    releaseOrder: 16,
    popularityScore: 62,
  },
  {
    id: 'habi-satchel-bag',
    name: 'Habi Satchel Bag',
    subtitle: 'Dual-Pocket Commuter Satchel',
    category: ['work-travel', 'everyday', 'mens', 'womens'],
    categoryLabel: 'Work & Travel · Leather & Solihiya',
    price: 750,
    image: './assets/aistudio/Habi_Satchel_Bag_79ea9537.jpeg',
    imageAlt:
      'Habi Satchel Bag in charcoal leather with hand-braided Leather Tan trim and dual woven solihiya buckled front pockets',
    isCutout: false,
    materials: 'Full-grain charcoal leather, braided Leather Tan piping, woven cane pockets',
    dimensions: '38 cm W × 28 cm H × 11 cm D',
    craftedBy: 'Local leather crafters & rattan weavers',
    story:
      'Built for daily work routines with two buckled solihiya front pockets, hand-laced leather edges, and room for a 15-inch laptop.',
    supportsMonogram: true,
    releaseOrder: 2,
    popularityScore: 84,
  },
  {
    id: 'tala-structured-satchel',
    name: 'Tala Structured Satchel Bag',
    subtitle: 'Flagship Heritage Satchel',
    category: ['work-travel', 'everyday', 'womens', 'mens'],
    categoryLabel: 'Flagship Satchel · Midnight Navy & Tan',
    price: 850,
    image: './assets/aistudio/Tala_Structured_Satchel_Bag_935a3f23.jpeg',
    imageAlt:
      'Tala Structured Satchel Bag in Midnight Navy leather with Leather Tan handles, Sun Gold star rivets, and Philippine sun turn-lock clasp',
    isCutout: false,
    materials:
      'Midnight Navy structured leather, embossed side panels, Leather Tan handles, brass sun lock',
    dimensions: '35 cm W × 26 cm H × 14 cm D',
    craftedBy: 'Senior Filipino patternmakers & leather artisans',
    story:
      'Our signature centerpiece—named after the guiding morning star. Finished with hand-set star corner rivets, a custom Philippine sun turn-lock, and an embossed key bell.',
    supportsMonogram: true,
    releaseOrder: 1,
    popularityScore: 99,
  },
  {
    id: 'okir-leather-messenger',
    name: 'Okir Leather Messenger Bag',
    subtitle: 'Hand-Tooled Heritage Flap',
    category: ['work-travel', 'mens', 'everyday'],
    categoryLabel: 'Messengers · Tooled Leather Tan',
    price: 890,
    image: './assets/aistudio/Okir_Leather_Messenger_Bag_36daff6e.jpeg',
    imageAlt:
      'Okir Leather Messenger Bag with embossed Mindanao Okir scroll motif on Leather Tan hide',
    materials: 'Vegetable-tanned Leather Tan hide, heavy cotton webbing strap, brass buckle',
    dimensions: '32 cm W × 26 cm H × 9 cm D',
    craftedBy: 'Filipino leather tooling artisans',
    story:
      'Deeply embossed with flowing Okir-inspired botanical scrollwork on rich Leather Tan hide that develops a warm patina with every mile.',
    supportsMonogram: true,
    releaseOrder: 9,
    popularityScore: 73,
  },
  {
    id: 'ilokano-inabel-briefcase',
    name: 'Ilokano Inabel Briefcase',
    subtitle: 'Executive Work Companion',
    category: ['work-travel', 'mens'],
    categoryLabel: 'Work & Travel · Inabel & Navy Leather',
    price: 950,
    image: './assets/aistudio/Ilokano_Inabel_Briefcase_b9a03677.jpeg',
    imageAlt:
      'Ilokano Inabel Briefcase in Midnight Navy leather with geometric handloom panel and Leather Tan straps',
    materials: 'Handloom Ilokano Inabel cotton, Midnight Navy leather, Leather Tan gussets',
    dimensions: '40 cm W × 29 cm H × 10 cm D',
    craftedBy: 'Ilocos wooden-loom weavers & leather craftsmen',
    story:
      'Padded 16-inch laptop protection wrapped in Midnight Navy leather and traditional northern Philippine geometric inabel weaving.',
    supportsMonogram: true,
    releaseOrder: 14,
    popularityScore: 64,
  },
  {
    id: 'okir-commuter-backpack',
    name: 'Okir Leather Commuter Backpack',
    subtitle: 'Structured Daily Pack',
    category: ['work-travel', 'mens'],
    categoryLabel: 'Work & Travel · Tan Leather & Abaca',
    price: 990,
    image: './assets/aistudio/Okir_Leather_Commuter_Backpack_2a9385a6.jpeg',
    imageAlt:
      'Okir Leather Commuter Backpack in Leather Tan with woven natural abaca front pocket',
    materials: 'Supple Leather Tan cowhide, natural abaca front pocket, cotton twill lining',
    dimensions: '31 cm W × 42 cm H × 14 cm D',
    craftedBy: 'Abaca fiber weavers & local bag makers',
    story:
      'Designed for daily movement with a dedicated laptop sleeve, breathable woven abaca front pocket, and contoured leather shoulder straps.',
    supportsMonogram: true,
    releaseOrder: 10,
    popularityScore: 66,
  },
  {
    id: 'bukidnon-abaca-duffel',
    name: 'Bukidnon Abaca Duffel',
    subtitle: 'Weekend & Cabin Weekender',
    category: ['work-travel', 'mens'],
    categoryLabel: 'Work & Travel · Abaca Canvas & Tan',
    price: 1150,
    image: './assets/aistudio/Bukidnon_Abaca_Duffel_Bag_6204c0ca.jpeg',
    imageAlt:
      'Bukidnon Abaca Duffel Bag in deep navy woven abaca with Leather Tan straps and luggage tag',
    materials: 'Heavyweight navy-dyed abaca weave, full-grain Leather Tan harness & tag',
    dimensions: '48 cm W × 28 cm H × 23 cm D',
    craftedBy: 'Bukidnon abaca growers, weavers & leatherworkers',
    story:
      'Woven from resilient Philippine abaca fiber and reinforced with saddle-stitched Leather Tan straps and a custom-embossed travel tag. Automatically qualifies for a complimentary bag charm.',
    supportsMonogram: true,
    releaseOrder: 15,
    popularityScore: 71,
  },
];

export const CATEGORY_FILTERS: { id: CollectionCategory; label: string }[] = [
  { id: 'all', label: 'All Pieces' },
  { id: 'charms-tags', label: 'Tags & Charms (from ₱200)' },
  { id: 'everyday', label: 'Totes & Crossbodies (from ₱300)' },
  { id: 'work-travel', label: 'Satchels & Work' },
  { id: 'womens', label: "Women's" },
  { id: 'mens', label: "Men's & Unisex" },
];
