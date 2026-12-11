import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Gift, Minus, Plus, Tag, Trash2, X } from 'lucide-react';
import {
  BagProduct,
  CHARM_CHOICES,
  DISCOUNT_RATE,
  DISCOUNT_THRESHOLD,
  FREE_CHARM_THRESHOLD,
  PRODUCTS,
} from '../data/catalog';
import { isFirstPurchaseForEmail } from '../data/account';

export interface BagItem {
  key: string;
  product: BagProduct;
  quantity: number;
  monogram?: string;
  variant?: string;
}

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  currentUserEmail?: string | null;
  freeCharmChoice: string;
  onChangeFreeCharm: (charm: string) => void;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onQuickAddProduct: (product: BagProduct) => void;
  onProceedToCheckout: () => void;
}

export function BagDrawer({
  open,
  items,
  currentUserEmail,
  freeCharmChoice,
  onChangeFreeCharm,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onQuickAddProduct,
  onProceedToCheckout,
}: BagDrawerProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const hasAccount = Boolean(currentUserEmail);
  const isFirstPurchase = hasAccount && isFirstPurchaseForEmail(currentUserEmail);
  const meetsMinSpend = subtotal >= DISCOUNT_THRESHOLD;
  const qualifiesForDiscount = hasAccount && isFirstPurchase && meetsMinSpend;
  const discountAmount = qualifiesForDiscount
    ? Math.round(subtotal * DISCOUNT_RATE)
    : 0;
  const remainingForMinSpend = Math.max(0, DISCOUNT_THRESHOLD - subtotal);
  const discountedSubtotal = subtotal - discountAmount;

  const qualifiesForFreeCharm = subtotal >= FREE_CHARM_THRESHOLD;
  const remainingForFreeCharm = Math.max(0, FREE_CHARM_THRESHOLD - subtotal);
  const progressPct = Math.min(
    100,
    Math.round((subtotal / FREE_CHARM_THRESHOLD) * 100)
  );

  const starterCharm = PRODUCTS.find((p) => p.id === 'filipino-inspired-charms');
  const starterTag = PRODUCTS.find((p) => p.id === 'personalized-leather-tag');

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#13294B]/40 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={prefersReducedMotion ? { x: 0 } : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? { x: 0 } : { x: '100%' }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-md flex-col justify-between bg-[#F9EEE0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#13294B]/12 px-6 py-5">
              <h2 className="font-serif text-2xl font-normal text-[#13294B]">
                Your Bag
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping bag"
                className="flex h-9 w-9 items-center justify-center text-[#13294B] hover:text-[#C98B5B]"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {items.length === 0 ? (
                <div className="py-14 text-center">
                  <p className="font-serif text-2xl font-normal text-[#13294B]">
                    Your bag is currently empty.
                  </p>
                  <p className="mt-2 text-[14px] text-[#13294B]/65">
                    Bags start at ₱300 and personalized tags at ₱200. Create an
                    account for 30% off your first purchase (₱2,000 minimum
                    spend), plus 1 free bag charm at ₱1,000+.
                  </p>
                  <a
                    href="#collection"
                    onClick={onClose}
                    className="mt-6 inline-block rounded-full border border-[#13294B] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                  >
                    Browse Collection
                  </a>
                </div>
              ) : (
                <>
                  {/* 30% First-Purchase Discount Banner */}
                  {qualifiesForDiscount ? (
                    <div className="mb-3 flex items-start gap-2.5 border border-[#13294B]/15 bg-[#13294B] px-4 py-3 text-[#F9EEE0]">
                      <Tag className="mt-0.5 h-4 w-4 shrink-0 text-[#F2B134]" strokeWidth={1.6} />
                      <div className="text-[12.5px]">
                        <p className="font-semibold">
                          30% First-Purchase Discount Applied (-₱
                          {discountAmount.toLocaleString('en-PH')})
                        </p>
                        <p className="opacity-80">
                          Account verified &amp; ₱2,000 minimum spend met.
                        </p>
                      </div>
                    </div>
                  ) : !hasAccount ? (
                    <div className="mb-3 border border-[#13294B]/15 bg-[#F3E4D0]/55 px-4 py-2.5 text-[12px] leading-relaxed text-[#13294B]/80">
                      {meetsMinSpend ? (
                        <>
                          Your ₱{subtotal.toLocaleString('en-PH')} bag meets the
                          ₱2,000 minimum spend!{' '}
                          <strong className="text-[#13294B]">
                            Create an account at checkout
                          </strong>{' '}
                          to unlock <strong className="text-[#13294B]">30% off</strong>{' '}
                          your first purchase.
                        </>
                      ) : (
                        <>
                          Create an account &amp; spend at least ₱2,000 (add{' '}
                          <strong className="tabular-nums text-[#13294B]">
                            ₱{remainingForMinSpend.toLocaleString('en-PH')}
                          </strong>{' '}
                          more) for 30% off your first purchase.
                        </>
                      )}
                    </div>
                  ) : isFirstPurchase ? (
                    <div className="mb-3 border border-[#13294B]/15 bg-[#F3E4D0]/55 px-4 py-2.5 text-[12px] text-[#13294B]/80">
                      Add{' '}
                      <strong className="tabular-nums text-[#13294B]">
                        ₱{remainingForMinSpend.toLocaleString('en-PH')}
                      </strong>{' '}
                      more (₱2,000 min. spend) to unlock 30% off your first
                      purchase.
                    </div>
                  ) : null}

                  {/* Free Bag Charm Progress / Unlocked Banner */}
                  <div className="mb-6 border border-[#13294B]/15 bg-[#F3E4D0]/65 p-4">
                    <div className="flex items-start gap-2.5">
                      <Gift
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#C98B5B]"
                        strokeWidth={1.6}
                      />
                      <div className="flex-1">
                        {qualifiesForFreeCharm ? (
                          <>
                            <p className="text-[12.5px] font-semibold text-[#13294B]">
                              1 Free Filipino Bag Charm Included (₱0)
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#13294B]/70">
                              Unlocked with your ₱1,000+ purchase. Select your
                              complimentary charm:
                            </p>
                            <label htmlFor="bag-free-charm" className="sr-only">
                              Select complimentary bag charm
                            </label>
                            <select
                              id="bag-free-charm"
                              value={freeCharmChoice}
                              onChange={(e) => onChangeFreeCharm(e.target.value)}
                              className="mt-2 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-2.5 py-1.5 text-[12px] font-medium text-[#13294B] focus:border-[#13294B] focus:outline-none"
                            >
                              {CHARM_CHOICES.map((charm) => (
                                <option key={charm} value={charm}>
                                  {charm}
                                </option>
                              ))}
                            </select>
                          </>
                        ) : (
                          <>
                            <p className="text-[12.5px] font-medium text-[#13294B]">
                              Add{' '}
                              <span className="font-semibold tabular-nums">
                                ₱{remainingForFreeCharm.toLocaleString('en-PH')}
                              </span>{' '}
                              more for 1 free bag charm
                            </p>
                            <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#13294B]/12">
                              <div
                                style={{ width: `${progressPct}%` }}
                                className="h-full bg-[#13294B] transition-all duration-300"
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <ul className="divide-y divide-[#13294B]/10">
                    {items.map((item) => (
                      <li key={item.key} className="flex gap-4 py-5 first:pt-0">
                        <div className="relative h-20 w-24 shrink-0 overflow-hidden border border-[#13294B]/10 bg-[#F9EEE0]">
                          {item.product.showFullFrame ? (
                            <>
                              <img
                                src={item.product.image}
                                alt=""
                                aria-hidden="true"
                                referrerPolicy="no-referrer"
                                className="absolute inset-0 h-full w-full scale-110 object-cover object-center blur-sm brightness-95"
                              />
                              <img
                                src={item.product.image}
                                alt={item.product.imageAlt}
                                referrerPolicy="no-referrer"
                                className="relative z-10 mx-auto h-full w-auto max-w-full object-contain"
                              />
                            </>
                          ) : (
                            <img
                              src={item.product.image}
                              alt={item.product.imageAlt}
                              referrerPolicy="no-referrer"
                              className={`h-full w-full ${
                                item.product.isCutout
                                  ? 'object-contain p-1.5'
                                  : `object-cover ${item.product.imagePosition ?? 'object-center'}`
                              }`}
                            />
                          )}
                        </div>
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-serif text-lg font-normal leading-snug text-[#13294B]">
                                {item.product.name}
                              </p>
                              {item.variant && (
                                <p className="mt-0.5 text-[11px] text-[#13294B]/65">
                                  {item.variant}
                                </p>
                              )}
                              {item.monogram && (
                                <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-[#C98B5B]">
                                  Tag Engraving: {item.monogram}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.product.name}`}
                              className="text-[#13294B]/45 hover:text-[#13294B]"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center border border-[#13294B]/20">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center text-[#13294B] hover:bg-[#13294B]/5"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-[12px] font-medium tabular-nums text-[#13294B]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center text-[#13294B] hover:bg-[#13294B]/5"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-[14px] font-medium tabular-nums text-[#13294B]">
                              ₱{(item.product.price * item.quantity).toLocaleString('en-PH')}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Optional Personal Touch Add-Ons */}
                  {(starterTag || starterCharm) && (
                    <div className="mt-6 border-t border-[#13294B]/10 pt-5">
                      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#C98B5B]">
                        Add a Personal Touch
                      </p>
                      <div className="mt-3 space-y-2.5">
                        {starterTag && (
                          <div className="flex items-center justify-between border border-[#13294B]/12 px-3.5 py-2.5">
                            <div>
                              <p className="text-[13px] font-medium text-[#13294B]">
                                {starterTag.name}
                              </p>
                              <p className="text-[12px] tabular-nums text-[#13294B]/65">
                                ₱{starterTag.price}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onQuickAddProduct(starterTag)}
                              className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#13294B] underline underline-offset-4 hover:text-[#C98B5B]"
                            >
                              + Add
                            </button>
                          </div>
                        )}
                        {starterCharm && (
                          <div className="flex items-center justify-between border border-[#13294B]/12 px-3.5 py-2.5">
                            <div>
                              <p className="text-[13px] font-medium text-[#13294B]">
                                {starterCharm.name}
                              </p>
                              <p className="text-[12px] tabular-nums text-[#13294B]/65">
                                ₱{starterCharm.price}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onQuickAddProduct(starterCharm)}
                              className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#13294B] underline underline-offset-4 hover:text-[#C98B5B]"
                            >
                              + Add
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#13294B]/12 px-6 py-6">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="text-[#13294B]/75">Products Subtotal</span>
                  <span className="font-medium tabular-nums text-[#13294B]">
                    ₱{subtotal.toLocaleString('en-PH')}
                  </span>
                </div>
                {qualifiesForDiscount && (
                  <div className="mt-1 flex items-center justify-between text-[13.5px] text-[#C98B5B]">
                    <span>30% Discount</span>
                    <span className="font-medium tabular-nums">
                      -₱{discountAmount.toLocaleString('en-PH')}
                    </span>
                  </div>
                )}
                {qualifiesForFreeCharm && (
                  <div className="mt-1 flex items-center justify-between text-[13px] text-[#C98B5B]">
                    <span>Free Bag Charm ({freeCharmChoice})</span>
                    <span className="font-medium tabular-nums">₱0</span>
                  </div>
                )}
                <div className="mt-2 flex items-center justify-between border-t border-[#13294B]/10 pt-2 text-[15px] font-semibold text-[#13294B]">
                  <span>Estimated Total</span>
                  <span className="tabular-nums">
                    ₱{discountedSubtotal.toLocaleString('en-PH')}
                  </span>
                </div>
                <p className="mt-1.5 text-[12px] text-[#13294B]/55">
                  Delivery fee (from ₱50 Manila · ₱150 Cebu/Davao · ₱200 CDO)
                  computed at checkout.
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={onProceedToCheckout}
                    className="w-full rounded-full bg-[#13294B] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
                  >
                    Proceed to Checkout — ₱{discountedSubtotal.toLocaleString('en-PH')}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
