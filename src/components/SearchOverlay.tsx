import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { BagProduct, PRODUCTS } from '../data/catalog';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: BagProduct) => void;
}

export function SearchOverlay({
  open,
  onClose,
  onSelectProduct,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const q = query.trim().toLowerCase();
  const matches = q
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.materials.toLowerCase().includes(q) ||
          p.craftedBy.toLowerCase().includes(q)
      )
    : [
        PRODUCTS.find((p) => p.id === 'tala-structured-satchel'),
        PRODUCTS.find((p) => p.id === 'mayumi-tote-bag'),
        PRODUCTS.find((p) => p.id === 'habi-satchel-bag'),
        PRODUCTS.find((p) => p.id === 'marilag-tote-bag'),
      ].filter((p): p is BagProduct => Boolean(p));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search Bag-ay Sa'yo collection"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#13294B]/35 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={prefersReducedMotion ? { y: 0 } : { y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { y: -16, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full border-b border-[#13294B]/12 bg-[#F9EEE0] px-6 py-8 md:px-12 lg:px-14"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto max-w-[1100px]">
              <div className="flex items-center gap-4 border-b border-[#13294B]/25 pb-3">
                <Search className="h-5 w-5 text-[#13294B]/60" strokeWidth={1.5} />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Tala, Mayumi, Marilag, Habi, charms, tags, solihiya..."
                  className="w-full bg-transparent text-[16px] text-[#13294B] placeholder:text-[#13294B]/40 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="flex h-9 w-9 items-center justify-center text-[#13294B] hover:text-[#C98B5B]"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>

              <div className="mt-6">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#C98B5B]">
                  {q ? `${matches.length} Matching Pieces` : 'Featured Pieces'}
                </p>

                {matches.length === 0 ? (
                  <p className="mt-4 text-[14px] text-[#13294B]/70">
                    No pieces matched “{query}”. Try searching for Tala, Mayumi,
                    Marilag, Habi, tag, charm, or solihiya.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-4">
                    {matches.slice(0, 8).map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          onSelectProduct(product);
                          onClose();
                        }}
                        className="group flex flex-col text-left"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#13294B]/10 bg-[#F9EEE0]">
                          {product.showFullFrame ? (
                            <>
                              <img
                                src={product.image}
                                alt=""
                                aria-hidden="true"
                                referrerPolicy="no-referrer"
                                className="absolute inset-0 h-full w-full scale-110 object-cover object-center blur-md brightness-95"
                              />
                              <img
                                src={product.image}
                                alt={product.imageAlt}
                                referrerPolicy="no-referrer"
                                className="relative z-10 mx-auto h-full w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                            </>
                          ) : (
                            <img
                              src={product.image}
                              alt={product.imageAlt}
                              referrerPolicy="no-referrer"
                              className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.04] ${
                                product.isCutout
                                  ? 'object-contain p-3'
                                  : `object-cover ${product.imagePosition ?? 'object-center'}`
                              }`}
                            />
                          )}
                        </div>
                        <p className="mt-2 font-serif text-lg font-normal text-[#13294B] group-hover:text-[#C98B5B]">
                          {product.name}
                        </p>
                        <p className="text-[13px] tabular-nums text-[#13294B]/70">
                          ₱{product.price.toLocaleString('en-PH')}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
