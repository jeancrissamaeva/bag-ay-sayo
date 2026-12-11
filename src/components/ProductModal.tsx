import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { BagProduct } from '../data/catalog';

interface ProductModalProps {
  product: BagProduct | null;
  onClose: () => void;
  onAddToBag: (product: BagProduct, monogram?: string, variant?: string) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToBag,
}: ProductModalProps) {
  const [monogram, setMonogram] = useState('');
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    undefined
  );
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMonogram('');
    setSelectedVariant(product?.variants?.[0]);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    const cleaned = monogram.trim();
    onAddToBag(product, cleaned || undefined, selectedVariant);
    onClose();
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#13294B]/45 p-4 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.98, y: 8 }
            }
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto bg-[#F9EEE0] shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center bg-[#F9EEE0]/95 text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>

            {/* Left Product Photograph */}
            <div className="relative flex items-center justify-center overflow-hidden border-b border-[#13294B]/10 bg-[#F9EEE0] md:col-span-6 md:border-b-0 md:border-r">
              {product.showFullFrame ? (
                <>
                  <img
                    src={product.image}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full scale-110 object-cover object-center blur-xl brightness-95"
                  />
                  <img
                    src={product.image}
                    alt={product.imageAlt}
                    referrerPolicy="no-referrer"
                    className="relative z-10 h-full max-h-[460px] w-full object-contain"
                  />
                </>
              ) : (
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  referrerPolicy="no-referrer"
                  className={`h-full max-h-[460px] w-full ${
                    product.isCutout
                      ? 'object-contain p-8 drop-shadow-[0_18px_22px_rgba(19,41,75,0.12)]'
                      : `object-cover ${product.imagePosition ?? 'object-center'}`
                  }`}
                />
              )}
            </div>

            {/* Right Product Details & Personalization */}
            <form
              onSubmit={handleSubmit}
              className="flex flex-col justify-between p-7 md:col-span-6 md:p-9"
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#C98B5B]">
                  {product.categoryLabel}
                </p>
                <h2
                  id="product-modal-title"
                  className="mt-2 font-serif text-3xl font-normal text-[#13294B] sm:text-4xl"
                >
                  {product.name}
                </h2>
                <p className="mt-2 text-lg font-medium tabular-nums text-[#13294B]">
                  ₱{product.price.toLocaleString('en-PH')}
                </p>

                <p className="mt-4 text-[14px] leading-relaxed text-[#13294B]/80">
                  {product.story}
                </p>

                <dl className="mt-5 space-y-2.5 border-t border-[#13294B]/10 pt-4 text-[13px]">
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-[#13294B]/60">Crafted By</dt>
                    <dd className="text-right text-[#13294B]">
                      {product.craftedBy}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-[#13294B]/60">Materials</dt>
                    <dd className="text-right text-[#13294B]">
                      {product.materials}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-[#13294B]/60">Dimensions</dt>
                    <dd className="text-right tabular-nums text-[#13294B]">
                      {product.dimensions}
                    </dd>
                  </div>
                </dl>

                {product.variants && product.variants.length > 0 && (
                  <div className="mt-5">
                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]">
                      Select Style / Shade
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.variants.map((variant) => {
                        const isSelected = selectedVariant === variant;
                        return (
                          <button
                            key={variant}
                            type="button"
                            onClick={() => setSelectedVariant(variant)}
                            className={`border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                              isSelected
                                ? 'border-[#13294B] bg-[#13294B] text-[#F9EEE0]'
                                : 'border-[#13294B]/25 text-[#13294B] hover:border-[#13294B]'
                            }`}
                          >
                            {variant}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {product.supportsMonogram && (
                  <div className="mt-5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="product-monogram"
                        className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]"
                      >
                        Complimentary Name Tag Engraving (Optional)
                      </label>
                      <span className="text-[11px] tabular-nums text-[#13294B]/55">
                        {monogram.length}/25
                      </span>
                    </div>
                    <input
                      id="product-monogram"
                      type="text"
                      maxLength={25}
                      value={monogram}
                      onChange={(e) => setMonogram(e.target.value.toUpperCase())}
                      placeholder="e.g. MELISSA or J. BAUTISTA"
                      className="mt-2 w-full border border-[#13294B]/25 bg-[#F9EEE0] px-3.5 py-2.5 text-[13px] tracking-[0.04em] text-[#13294B] placeholder:text-[#13294B]/35 focus:border-[#13294B] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="mt-7 pt-2">
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#13294B] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
                >
                  Add to Bag — ₱{product.price.toLocaleString('en-PH')}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
