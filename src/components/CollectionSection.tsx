import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  BagProduct,
  CATEGORY_FILTERS,
  CollectionCategory,
  PRODUCTS,
  SUPPORTIVE_TAGLINE,
} from '../data/catalog';

interface CollectionSectionProps {
  onSelectProduct: (product: BagProduct) => void;
  onQuickAdd: (product: BagProduct) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function CollectionSection({
  onSelectProduct,
  onQuickAdd,
}: CollectionSectionProps) {
  const [activeCategory, setActiveCategory] = useState<CollectionCategory>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const displayedProducts = useMemo(() => {
    const base =
      activeCategory === 'all'
        ? PRODUCTS
        : PRODUCTS.filter((item) => item.category.includes(activeCategory));

    if (sortBy === 'price-asc') {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...base].sort((a, b) => b.price - a.price);
    }
    return base;
  }, [activeCategory, sortBy]);

  const handleQuickAddClick = (product: BagProduct) => {
    onQuickAdd(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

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

            {/* Sort Control */}
            <div className="shrink-0">
              <label htmlFor="collection-sort" className="sr-only">
                Sort pieces
              </label>
              <select
                id="collection-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="border border-[#13294B]/20 bg-[#F9EEE0] px-3 py-1.5 text-[12px] font-medium text-[#13294B] focus:border-[#13294B] focus:outline-none"
              >
                <option value="featured">Curated Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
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
          {displayedProducts.map((product) => (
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

              <div className="mt-3 flex items-center gap-5">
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
                  {justAddedId === product.id ? 'Added to Bag' : '+ Add to Bag'}
                </button>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
