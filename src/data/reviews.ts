import { loadOrders, UserAccount } from './account';

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  authorLocation: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

const REVIEWS_STORAGE_KEY = 'bagaysayo_reviews_v1';

// Curated placeholder customer reviews (all 4.9 - 5.0 stars).
// Some items intentionally have multiple reviews while newer/select items have 0 reviews yet.
export const PLACEHOLDER_REVIEWS: Record<string, ProductReview[]> = {
  'tala-structured-satchel': [
    {
      id: 'rev-tala-1',
      productId: 'tala-structured-satchel',
      authorName: 'Camille R.',
      authorLocation: 'Makati City',
      rating: 5.0,
      title: 'Signature sun turn-lock turns heads at work',
      comment:
        'The Midnight Navy leather and Leather Tan handles feel remarkably structured. Fits my daily organizer and tablet effortlessly.',
      createdAt: '2026-10-18',
      verifiedPurchase: true,
    },
    {
      id: 'rev-tala-2',
      productId: 'tala-structured-satchel',
      authorName: 'Patricia M.',
      authorLocation: 'Cebu City',
      rating: 5.0,
      title: 'Worth every peso — heirloom quality',
      comment:
        'Ordered from Cebu and it arrived in its unbleached cotton dust bag. Stitching and embossed key bell details are spotless.',
      createdAt: '2026-10-29',
      verifiedPurchase: true,
    },
    {
      id: 'rev-tala-3',
      productId: 'tala-structured-satchel',
      authorName: 'Alyssa D.',
      authorLocation: 'Quezon City',
      rating: 5.0,
      title: 'My go-to client meeting satchel',
      comment:
        'Lighter than I expected for such a firm silhouette, and the brass sun clasp shuts with a reassuring click.',
      createdAt: '2026-11-12',
      verifiedPurchase: true,
    },
    {
      id: 'rev-tala-4',
      productId: 'tala-structured-satchel',
      authorName: 'Beatriz V.',
      authorLocation: 'Pasay City',
      rating: 5.0,
      title: 'Matched it with the custom tan tag',
      comment:
        'Picked this up at MOA and paired it with my custom embossed tag. Subtle Filipino heritage you can wear every day.',
      createdAt: '2026-11-24',
      verifiedPurchase: true,
    },
  ],
  'habi-tote-bag': [
    {
      id: 'rev-habi-tote-1',
      productId: 'habi-tote-bag',
      authorName: 'Danica S.',
      authorLocation: 'Pasig City',
      rating: 4.9,
      title: 'Stands upright on my office desk',
      comment:
        'The Midnight Navy reinforced corners keep the solihiya cane frame upright all day. Holds my 14-inch laptop with space to spare.',
      createdAt: '2026-10-08',
      verifiedPurchase: true,
    },
    {
      id: 'rev-habi-tote-2',
      productId: 'habi-tote-bag',
      authorName: 'Kristine L.',
      authorLocation: 'Davao City',
      rating: 5.0,
      title: 'Breathable weave & supple straps',
      comment:
        'Rattan weave is super smooth — never snags on knitwear or silk blouses. Delivery to Davao arrived in 3 business days.',
      createdAt: '2026-11-04',
      verifiedPurchase: true,
    },
    {
      id: 'rev-habi-tote-3',
      productId: 'habi-tote-bag',
      authorName: 'Sophia G.',
      authorLocation: 'Taguig (BGC)',
      rating: 4.9,
      title: 'Favorite everyday work tote',
      comment:
        'Balanced and chic. Received the free palm star charm on my ₱1,000+ order and clipped it straight on.',
      createdAt: '2026-11-19',
      verifiedPurchase: true,
    },
  ],
  'mayumi-tote-bag': [
    {
      id: 'rev-mayumi-1',
      productId: 'mayumi-tote-bag',
      authorName: 'Isabel T.',
      authorLocation: 'Cebu City',
      rating: 5.0,
      title: 'Soft pebbled hide and delicate Capiz shimmer',
      comment:
        'The cascading Capiz shell charm catches natural sunlight as you walk. Very comfortable over the shoulder.',
      createdAt: '2026-10-11',
      verifiedPurchase: true,
    },
    {
      id: 'rev-mayumi-2',
      productId: 'mayumi-tote-bag',
      authorName: 'Angelica P.',
      authorLocation: 'Cagayan de Oro',
      rating: 5.0,
      title: 'Picked it up at Limketkai Craft Studio',
      comment:
        'Zero shipping fee with pickup and the warmth of the Leather Tan hue looks even richer in person.',
      createdAt: '2026-11-15',
      verifiedPurchase: true,
    },
  ],
  'liham-envelope-clutch': [
    {
      id: 'rev-liham-1',
      productId: 'liham-envelope-clutch',
      authorName: 'Monica F.',
      authorLocation: 'Manila',
      rating: 4.9,
      title: 'Elegant Capiz mosaic for just ₱300',
      comment:
        'Bought the Espresso Capiz shade for a wedding and ended up using it every weekend. Unbeatable value.',
      createdAt: '2026-09-28',
      verifiedPurchase: true,
    },
    {
      id: 'rev-liham-2',
      productId: 'liham-envelope-clutch',
      authorName: 'Trisha B.',
      authorLocation: 'Bacoor, Cavite',
      rating: 5.0,
      title: 'Gift-ready in unbleached cotton packaging',
      comment:
        'Ordered three in Cream Solihiya for bridesmaids. Everyone adored the hand-laced leather borders.',
      createdAt: '2026-10-21',
      verifiedPurchase: true,
    },
    {
      id: 'rev-liham-3',
      productId: 'liham-envelope-clutch',
      authorName: 'Hannah Q.',
      authorLocation: 'Iloilo City',
      rating: 4.9,
      title: 'Slips easily inside larger totes too',
      comment:
        'Great as an evening clutch on its own and works neatly as a document/tablet folio inside my travel bag.',
      createdAt: '2026-11-18',
      verifiedPurchase: true,
    },
  ],
  'marilag-tote-bag': [
    {
      id: 'rev-marilag-1',
      productId: 'marilag-tote-bag',
      authorName: 'Clarisse N.',
      authorLocation: 'Makati City',
      rating: 5.0,
      title: 'Rose-blush quilted leather & capiz lattice',
      comment:
        'The Capiz windowpane lattice is truly special. Feminine without feeling fragile.',
      createdAt: '2026-11-09',
      verifiedPurchase: true,
    },
    {
      id: 'rev-marilag-2',
      productId: 'marilag-tote-bag',
      authorName: 'Erika C.',
      authorLocation: 'Quezon City',
      rating: 5.0,
      title: 'Compliments everywhere I carry it',
      comment:
        'Paired with the Marilag Pink embossed leather tag—clean craftsmanship throughout.',
      createdAt: '2026-11-28',
      verifiedPurchase: true,
    },
  ],
  'sampaguita-bucket-bag': [
    {
      id: 'rev-sampaguita-1',
      productId: 'sampaguita-bucket-bag',
      authorName: 'Giselle O.',
      authorLocation: 'Santa Rosa, Laguna',
      rating: 4.9,
      title: 'Lightweight plaited pandan for daily errands',
      comment:
        'Love the little antique brass sampaguita blossoms on the cord. Roomier inside than photos suggest.',
      createdAt: '2026-10-14',
      verifiedPurchase: true,
    },
    {
      id: 'rev-sampaguita-2',
      productId: 'sampaguita-bucket-bag',
      authorName: 'Paula M.',
      authorLocation: 'Parañaque',
      rating: 4.9,
      title: 'Effortless navy & natural weave combo',
      comment:
        'Holds my wallet, umbrella, and water bottle upright. Pairs nicely with linen and denim.',
      createdAt: '2026-11-06',
      verifiedPurchase: true,
    },
  ],
  'sinag-saddle-crossbody': [
    {
      id: 'rev-sinag-1',
      productId: 'sinag-saddle-crossbody',
      authorName: 'Veronica H.',
      authorLocation: 'Baguio City',
      rating: 4.9,
      title: 'Braided navy-tan edge detailing is gorgeous',
      comment:
        'Crossbody strap adjusts comfortably for petty travel days and the sunburst clasp adds subtle motion.',
      createdAt: '2026-10-30',
      verifiedPurchase: true,
    },
  ],
  'capiz-solihiya-tote': [
    {
      id: 'rev-capiz-tote-1',
      productId: 'capiz-solihiya-tote',
      authorName: 'Leah A.',
      authorLocation: 'Mandaue, Cebu',
      rating: 5.0,
      title: 'Luminous mother-of-pearl hexagon panel',
      comment:
        'Feels breezy for coastal weekends yet structured enough for cafe work mornings.',
      createdAt: '2026-11-16',
      verifiedPurchase: true,
    },
  ],
  'habi-satchel-bag': [
    {
      id: 'rev-habi-satchel-1',
      productId: 'habi-satchel-bag',
      authorName: 'Rafael K.',
      authorLocation: 'Ortigas, Pasig',
      rating: 4.9,
      title: 'Fits a 15-inch laptop + dual front pockets',
      comment:
        'Charcoal full-grain leather with the braided Leather Tan piping gives a handsome contrast.',
      createdAt: '2026-10-26',
      verifiedPurchase: true,
    },
    {
      id: 'rev-habi-satchel-2',
      productId: 'habi-satchel-bag',
      authorName: 'Marco E.',
      authorLocation: 'Davao City',
      rating: 4.9,
      title: 'Great commuter bag for daily office runs',
      comment:
        'Buckets on the front hold chargers and transit cards neatly without bulging.',
      createdAt: '2026-11-14',
      verifiedPurchase: true,
    },
  ],
  'okir-leather-messenger': [
    {
      id: 'rev-okir-msg-1',
      productId: 'okir-leather-messenger',
      authorName: 'Paolo R.',
      authorLocation: 'Cagayan de Oro',
      rating: 5.0,
      title: 'Deeply tooled Okir scrollwork on thick hide',
      comment:
        'The embossing has real depth and character. Heavy cotton webbing shoulder strap distributes weight well.',
      createdAt: '2026-11-02',
      verifiedPurchase: true,
    },
  ],
  'personalized-leather-tag': [
    {
      id: 'rev-tag-1',
      productId: 'personalized-leather-tag',
      authorName: 'Melissa Y.',
      authorLocation: 'Makati City',
      rating: 5.0,
      title: 'Crisp blind debossing & antique brass buckle',
      comment:
        'Ordered one in Leather Tan with Classic Serif lettering and my initial emblem—looks bespoke on my satchel.',
      createdAt: '2026-10-19',
      verifiedPurchase: true,
    },
    {
      id: 'rev-tag-2',
      productId: 'personalized-leather-tag',
      authorName: 'Lorenzo V.',
      authorLocation: 'Cebu City',
      rating: 5.0,
      title: 'Made wonderful ₱200 holiday gifts',
      comment:
        'Warm Sand and Midnight Navy hides both have rich grain texture. Fast turnaround too.',
      createdAt: '2026-11-22',
      verifiedPurchase: true,
    },
  ],
};

function loadUserSubmittedReviews(): ProductReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ProductReview[]) : [];
  } catch {
    return [];
  }
}

export function getReviewsForProduct(productId: string): ProductReview[] {
  const userReviews = loadUserSubmittedReviews().filter(
    (r) => r.productId === productId
  );
  const baseReviews = PLACEHOLDER_REVIEWS[productId] ?? [];
  return [...userReviews, ...baseReviews];
}

export function getProductRatingSummary(productId: string): {
  averageRating: number;
  reviewCount: number;
} {
  const reviews = getReviewsForProduct(productId);
  if (reviews.length === 0) {
    return { averageRating: 0, reviewCount: 0 };
  }
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  const avg = Number((sum / reviews.length).toFixed(1));
  return {
    averageRating: avg,
    reviewCount: reviews.length,
  };
}

export function checkUserReviewEligibility(
  currentUser: UserAccount | null,
  productName: string
): {
  allowed: boolean;
  reason: 'no-account' | 'not-purchased' | 'eligible';
} {
  if (!currentUser) {
    return { allowed: false, reason: 'no-account' };
  }
  const normalizedEmail = currentUser.email.trim().toLowerCase();
  const normalizedProduct = productName.trim().toLowerCase();

  const orders = loadOrders().filter(
    (o) =>
      o.email.toLowerCase() === normalizedEmail && o.status !== 'cancelled'
  );

  const hasPurchased = orders.some((order) =>
    order.items.some((item) => item.name.toLowerCase() === normalizedProduct)
  );

  if (!hasPurchased) {
    return { allowed: false, reason: 'not-purchased' };
  }
  return { allowed: true, reason: 'eligible' };
}

export function saveUserReview(params: {
  productId: string;
  user: UserAccount;
  rating: number;
  title: string;
  comment: string;
}): ProductReview {
  const locationParts = [params.user.city, params.user.province].filter(Boolean);
  const review: ProductReview = {
    id: `rev-usr-${Date.now()}`,
    productId: params.productId,
    authorName: params.user.name,
    authorLocation:
      locationParts.length > 0 ? locationParts.join(', ') : 'Verified Buyer',
    rating: params.rating,
    title: params.title.trim(),
    comment: params.comment.trim(),
    createdAt: new Date().toISOString().slice(0, 10),
    verifiedPurchase: true,
  };
  const existing = loadUserSubmittedReviews();
  localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify([review, ...existing]));
  return review;
}
