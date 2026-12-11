import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown, SlidersHorizontal, Star } from 'lucide-react';
import {
  BagProduct,
  CATEGORY_FILTERS,
  CollectionCategory,
  PRODUCTS,
  SUPPORTIVE_TAGLINE,
} from '../data/catalog';
import { getProductRatingSummary } from '../data/reviews';

interface CollectionSectionProps {
  reviewsRevision?: number;
  onSelectProduct: (product: BagProduct) => void;
  onQuickAdd: (product: BagProduct) => void;
}

type SortOption =
  | 'top-rated'
  | 'most-popular'
  | 'newest'
  | 'price-asc'
  | 'price-desc';

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'top-rated', label: 'Top Rated' },
  { id: 'most-popular', label: 'Most Popular' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
];

export function CollectionSection({
  reviewsRevision = 0,
  onSelectProduct,
  onQuickAdd,
}: CollectionSectionProps) {
  const [activeCategory, setActiveCategory] = useState<CollectionCategory>('all');
  const [sortBy, setSortBy] = useState<SortOption>('top-rated');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const sortDropdownRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!sortMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(e.target as Node)
      ) {
        setSortMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSortMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [sortMenuOpen]);

  const ratingsMap = useMemo(() => {
    const map: Record<string, { averageRating: number; reviewCount: number }> = {};
    for (const item of PRODUCTS) {
      map[item.id] = getProductRatingSummary(item.id);
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewsRevision]);

  const displayedProducts = useMemo(() => {
    const base =
      activeCategory === 'all'
        ? PRODUCTS
        : PRODUCTS.filter((item) => item.category.includes(activeCategory));

    if (sortBy === 'top-rated') {
      return [...base].sort((a, b) => {
        const ra = ratingsMap[a.id] ?? { averageRating: 0, reviewCount: 0 };
        const rb = ratingsMap[b.id] ?? { averageRating: 0, reviewCount: 0 };
        if (rb.averageRating !== ra.averageRating) {
          return rb.averageRating - ra.averageRating;
        }
        if (rb.reviewCount !== ra.reviewCount) {
          return rb.reviewCount - ra.reviewCount;
        }
        return b.popularityScore - a.popularityScore;
      });
    }

    if (sortBy === 'most-popular') {
      return [...base].sort((a, b) => {
        const ra = ratingsMap[a.id]?.reviewCount ?? 0;
        const rb = ratingsMap[b.id]?.reviewCount ?? 0;
        return b.popularityScore + rb * 2 - (a.popularityScore + ra * 2);
      });
    }

    if (sortBy === 'newest') {
      return [...base].sort((a, b) => b.releaseOrder - a.releaseOrder);
    }

    if (sortBy === 'price-asc') {
      return [...base].sort((a, b) => a.price - b.price);
    }

    return [...base].sort((a, b) => b.price - a.price);
  }, [activeCategory, sortBy, ratingsMap]);

  const handleQuickAddClick = (product: BagProduct) => {
    onQuickAdd(product);
    if (product.id !== 'personalized-leather-tag') {
      setJustAddedId(product.id);
      window.setTimeout(() => {
        setJustAddedId((curr) => (curr === product.id ? null : curr));
      }, 1200);
    }
  };

  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label ?? 'Top Rated';

  return (
    <section
      id="collection"
      className="bg-[#F9EEE0] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-14">
        {/* Section Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex flex-col justify-between gap-6 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <h2 className="font-serif text-4xl font-normal tracking-[-0.01em] text-[#13294B] sm:text-5xl">
              {SUPPORTIVE_TAGLINE}
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
            {/* Interactive Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter collection by category"
              className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-x-7"
            >
              {CATEGORY_FILTERS.map((cat) => {
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`relative pb-2 text-[15px] font-medium tracking-[0.005em] whitespace-nowrap shrink-0 transition-colors sm:text-[16px] ${
                      isSelected
                        ? 'text-[#13294B]'
                        : 'text-[#13294B]/60 hover:text-[#13294B]'
                    }`}
                  >
                    {cat.label}
                    {isSelected && (
                      <motion.span
                        layoutId="collection-tab-underline"
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C98B5B]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Editorial Custom Filter & Sort Dropdown */}
            <div ref={sortDropdownRef} className="relative z-30 shrink-0">
              <button
                type="button"
                id="collection-sort"
                aria-haspopup="listbox"
                aria-expanded={sortMenuOpen}
                onClick={() => setSortMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-2.5 border px-4 py-2 text-[12.5px] font-medium tracking-[0.03em] transition-all ${
                  sortMenuOpen
                    ? 'border-[#13294B] bg-[#13294B] text-[#F9EEE0] shadow-md'
                    : 'border-[#13294B]/25 bg-[#F9EEE0] text-[#13294B] hover:border-[#13294B] hover:bg-[#F3E4D0]/55'
                }`}
              >
                <SlidersHorizontal
                  className={`h-3.5 w-3.5 ${
                    sortMenuOpen ? 'text-[#F2B134]' : 'text-[#C98B5B]'
                  }`}
                  strokeWidth={1.7}
                />
                <span className="whitespace-nowrap">{activeSortLabel}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    sortMenuOpen ? 'rotate-180 opacity-90' : 'opacity-65'
                  }`}
                  strokeWidth={1.7}
                />
              </button>

              <AnimatePresence>
                {sortMenuOpen && (
                  <motion.ul
                    role="listbox"
                    aria-labelledby="collection-sort"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 6, scale: 0.98 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 4, scale: 0.98 }
                    }
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 mt-2 w-56 border border-[#13294B]/18 bg-[#F9EEE0] py-1.5 shadow-[0_14px_32px_rgba(19,41,75,0.14)]"
                  >
                    <li className="border-b border-[#13294B]/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C98B5B]">
                      Filter &amp; Sort
                    </li>
                    {SORT_OPTIONS.map((option) => {
                      const active = option.id === sortBy;
                      return (
                        <li key={option.id} role="option" aria-selected={active}>
                          <button
                            type="button"
                            onClick={() => {
                              setSortBy(option.id);
                              setSortMenuOpen(false);
                            }}
                            className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-[13px] transition-colors ${
                              active
                                ? 'bg-[#F3E4D0]/75 font-semibold text-[#13294B]'
                                : 'text-[#13294B]/80 hover:bg-[#F3E4D0]/45 hover:text-[#13294B]'
                            }`}
                          >
                            <span>{option.label}</span>
                            {active && (
                              <Check
                                className="h-3.5 w-3.5 text-[#C98B5B]"
                                strokeWidth={2}
                              />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-[#13294B]/18 via-[#C98B5B]/35 to-transparent"
          />
        </motion.div>

        {/* Spacious Editorial Product Gallery */}
        <motion.div
          key={`${activeCategory}-${sortBy}`}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
        >
          {displayedProducts.map((product) => {
            const ratingInfo = ratingsMap[product.id] ?? {
              averageRating: 0,
              reviewCount: 0,
            };

            return (
              <article
                key={product.id}
                className="group flex flex-col transition-transform duration-300 hover:-translate-y-1"
              >
                {/* Product Image Frame on #F9EEE0 with subtle hairline */}
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  aria-label={`View ${product.name}`}
                  className="relative aspect-[4/3] w-full overflow-hidden border border-[#13294B]/10 bg-[#F9EEE0] text-left transition-shadow duration-300 group-hover:shadow-[0_14px_28px_rgba(19,41,75,0.08)] focus-visible:rounded-sm"
                >
                  {product.showFullFrame ? (
                    <>
                      <img
                        src={product.image}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 h-full w-full scale-110 object-cover object-center blur-xl brightness-95 saturate-110"
                      />
                      <img
                        src={product.image}
                        alt={product.imageAlt}
                        referrerPolicy="no-referrer"
                        className="relative z-10 mx-auto h-full w-auto max-w-full object-contain transition-transform duration-500 ease-out [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] group-hover:scale-[1.04]"
                      />
                    </>
                  ) : (
                    <img
                      src={product.image}
                      alt={product.imageAlt}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.05] ${
                        product.isCutout
                          ? 'object-contain p-4 drop-shadow-[0_14px_18px_rgba(19,41,75,0.1)]'
                          : `object-cover ${product.imagePosition ?? 'object-center'}`
                      }`}
                    />
                  )}
                </button>

                {/* Understated Editorial Label & Actions */}
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#C98B5B]">
                      {product.categoryLabel}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-normal text-[#13294B]">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left transition-colors hover:text-[#C98B5B]"
                      >
                        {product.name}
                      </button>
                    </h3>
                    <p className="mt-1 text-[12px] text-[#13294B]/60">
                      {product.craftedBy}
                    </p>
                  </div>

                  <span className="pt-0.5 text-[15px] font-medium tabular-nums text-[#13294B] whitespace-nowrap shrink-0">
                    ₱{product.price.toLocaleString('en-PH')}
                  </span>
                </div>

                {/* Review Summary & Quick Actions */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-5">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-[12px] font-medium uppercase tracking-[0.06em] text-[#13294B]/75 underline decoration-[#13294B]/25 underline-offset-4 transition-colors hover:text-[#13294B] hover:decoration-[#13294B]"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAddClick(product)}
                      className="text-[12px] font-medium uppercase tracking-[0.06em] text-[#C98B5B] transition-colors hover:text-[#13294B]"
                    >
                      {justAddedId === product.id ? 'Added to Cart' : '+ Add to Cart'}
                    </button>
                  </div>

                  {ratingInfo.reviewCount > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-medium tabular-nums text-[#13294B]/75">
                      <Star
                        className="h-3.5 w-3.5 fill-[#F2B134] text-[#F2B134]"
                        strokeWidth={1.5}
                      />
                      <span>{ratingInfo.averageRating.toFixed(1)}</span>
                      <span className="text-[#13294B]/50">
                        ({ratingInfo.reviewCount})
                      </span>
                    </span>
                  ) : (
                    <span className="text-[11.5px] text-[#13294B]/45">
                      No reviews yet
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
