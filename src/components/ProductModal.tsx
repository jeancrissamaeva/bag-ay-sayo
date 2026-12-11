import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Lock, MessageSquare, Star, X } from 'lucide-react';
import { BagProduct } from '../data/catalog';
import { UserAccount } from '../data/account';
import {
  checkUserReviewEligibility,
  getProductRatingSummary,
  getReviewsForProduct,
  ProductReview,
  saveUserReview,
} from '../data/reviews';

interface ProductModalProps {
  product: BagProduct | null;
  currentUser: UserAccount | null;
  onClose: () => void;
  onAddToCart: (product: BagProduct, monogram?: string, variant?: string) => void;
  onRedirectToTagStudio: () => void;
  onOpenAccount: () => void;
  onReviewSubmitted: () => void;
}

export function ProductModal({
  product,
  currentUser,
  onClose,
  onAddToCart,
  onRedirectToTagStudio,
  onOpenAccount,
  onReviewSubmitted,
}: ProductModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    undefined
  );
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setSelectedVariant(product?.variants?.[0]);
    setActiveTab('details');
    setReviewRating(5);
    setReviewTitle('');
    setReviewComment('');
    setReviewError('');
    setReviewSuccess('');
    if (product) {
      setReviews(getReviewsForProduct(product.id));
    } else {
      setReviews([]);
    }
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, onClose]);

  const handleSubmitCart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (product.id === 'personalized-leather-tag') {
      onClose();
      onRedirectToTagStudio();
      return;
    }
    onAddToCart(product, undefined, selectedVariant);
    onClose();
  };

  const eligibility = product
    ? checkUserReviewEligibility(currentUser, product.name)
    : { allowed: false as const, reason: 'no-account' as const };

  const ratingSummary = product
    ? getProductRatingSummary(product.id)
    : { averageRating: 0, reviewCount: 0 };

  const handleCreateReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !currentUser || !eligibility.allowed) return;
    setReviewError('');
    setReviewSuccess('');

    if (!reviewTitle.trim() || !reviewComment.trim()) {
      setReviewError('Please enter both a review headline and comment.');
      return;
    }

    saveUserReview({
      productId: product.id,
      user: currentUser,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
    });

    setReviews(getReviewsForProduct(product.id));
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
    setReviewSuccess('Thank you! Your verified buyer review is now posted.');
    onReviewSubmitted();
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

            {/* Right Product Details & Customer Reviews */}
            <div className="flex flex-col justify-between p-7 md:col-span-6 md:p-9">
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
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-lg font-medium tabular-nums text-[#13294B]">
                    ₱{product.price.toLocaleString('en-PH')}
                  </p>

                  {/* Explicit Reviews Button */}
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab((prev) =>
                        prev === 'reviews' ? 'details' : 'reviews'
                      )
                    }
                    className={`inline-flex items-center gap-1.5 border px-3.5 py-1.5 text-[11.5px] font-medium uppercase tracking-[0.1em] transition-colors ${
                      activeTab === 'reviews'
                        ? 'border-[#13294B] bg-[#13294B] text-[#F9EEE0]'
                        : 'border-[#13294B]/25 text-[#13294B] hover:border-[#13294B]'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        ratingSummary.reviewCount > 0
                          ? 'fill-[#F2B134] text-[#F2B134]'
                          : ''
                      }`}
                      strokeWidth={1.6}
                    />
                    <span>
                      Reviews{' '}
                      {ratingSummary.reviewCount > 0
                        ? `(${ratingSummary.averageRating.toFixed(1)} · ${ratingSummary.reviewCount})`
                        : '(0)'}
                    </span>
                  </button>
                </div>

                {/* Panel Switcher: Details vs Customer Reviews */}
                <div className="mt-5 flex gap-5 border-b border-[#13294B]/12 pb-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('details')}
                    className={`text-[11.5px] font-medium uppercase tracking-[0.12em] ${
                      activeTab === 'details'
                        ? 'text-[#13294B] underline decoration-[#C98B5B] underline-offset-8'
                        : 'text-[#13294B]/55 hover:text-[#13294B]'
                    }`}
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className={`text-[11.5px] font-medium uppercase tracking-[0.12em] ${
                      activeTab === 'reviews'
                        ? 'text-[#13294B] underline decoration-[#C98B5B] underline-offset-8'
                        : 'text-[#13294B]/55 hover:text-[#13294B]'
                    }`}
                  >
                    Reviews ({reviews.length})
                  </button>
                </div>

                {activeTab === 'details' ? (
                  <div>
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
                  </div>
                ) : (
                  /* CUSTOMER REVIEWS TAB */
                  <div className="mt-4 space-y-4">
                    {/* Rating Summary Banner */}
                    <div className="flex items-center justify-between border border-[#13294B]/12 bg-[#F3E4D0]/60 px-4 py-3">
                      {reviews.length > 0 ? (
                        <>
                          <div className="flex items-center gap-2">
                            <Star
                              className="h-4 w-4 fill-[#F2B134] text-[#F2B134]"
                              strokeWidth={1.5}
                            />
                            <span className="font-serif text-2xl text-[#13294B] tabular-nums">
                              {ratingSummary.averageRating.toFixed(1)}
                            </span>
                            <span className="text-[12.5px] text-[#13294B]/65">
                              / 5.0
                            </span>
                          </div>
                          <span className="text-[12px] font-medium text-[#13294B]/75">
                            {reviews.length} customer{' '}
                            {reviews.length === 1 ? 'review' : 'reviews'}
                          </span>
                        </>
                      ) : (
                        <div className="flex items-center gap-2 text-[13px] text-[#13294B]/75">
                          <MessageSquare className="h-4 w-4 text-[#C98B5B]" />
                          <span>No customer reviews yet for this piece.</span>
                        </div>
                      )}
                    </div>

                    {/* Reviews List */}
                    {reviews.length > 0 && (
                      <ul className="max-h-56 space-y-3 overflow-y-auto pr-1">
                        {reviews.map((rev) => (
                          <li
                            key={rev.id}
                            className="border border-[#13294B]/10 bg-[#F9EEE0] p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 text-[12px] font-semibold tabular-nums text-[#13294B]">
                                  <Star className="h-3.5 w-3.5 fill-[#F2B134] text-[#F2B134]" />
                                  {rev.rating.toFixed(1)}
                                </span>
                                <span className="text-[12.5px] font-medium text-[#13294B]">
                                  {rev.authorName}
                                </span>
                                <span className="text-[11px] text-[#13294B]/55">
                                  · {rev.authorLocation}
                                </span>
                              </div>
                              <span className="text-[11px] tabular-nums text-[#13294B]/50">
                                {rev.createdAt}
                              </span>
                            </div>
                            <p className="mt-1.5 text-[13px] font-semibold text-[#13294B]">
                              {rev.title}
                            </p>
                            <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#13294B]/80">
                              {rev.comment}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Strictly Account + Prior Purchase Verified Review Form */}
                    <div className="border-t border-[#13294B]/12 pt-4">
                      {eligibility.reason === 'no-account' && (
                        <div className="border border-[#13294B]/15 bg-[#F3E4D0]/50 p-3.5 text-[12.5px] text-[#13294B]/80">
                          <div className="flex items-start gap-2">
                            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#C98B5B]" />
                            <div>
                              <p className="font-semibold text-[#13294B]">
                                Account Required to Create a Review
                              </p>
                              <p className="mt-0.5">
                                Only registered customers who have purchased this
                                item can write a review.
                              </p>
                              <button
                                type="button"
                                onClick={onOpenAccount}
                                className="mt-2 text-[11px] font-medium uppercase tracking-[0.1em] text-[#C98B5B] underline underline-offset-4 hover:text-[#13294B]"
                              >
                                Sign In or Create Account
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {eligibility.reason === 'not-purchased' && (
                        <div className="border border-[#13294B]/15 bg-[#F3E4D0]/50 p-3.5 text-[12.5px] text-[#13294B]/80">
                          <div className="flex items-start gap-2">
                            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#C98B5B]" />
                            <div>
                              <p className="font-semibold text-[#13294B]">
                                Verified Buyers Only
                              </p>
                              <p className="mt-0.5">
                                You have not purchased{' '}
                                <strong className="text-[#13294B]">
                                  {product.name}
                                </strong>{' '}
                                under this account yet. Purchase this piece first
                                to leave a review.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {eligibility.allowed && (
                        <form onSubmit={handleCreateReview} className="space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#13294B]">
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#C98B5B]" />
                              <span>Write a Verified Review</span>
                            </p>
                            <select
                              aria-label="Select star rating"
                              value={reviewRating}
                              onChange={(e) =>
                                setReviewRating(Number(e.target.value))
                              }
                              className="border border-[#13294B]/20 bg-[#F9EEE0] px-2.5 py-1 text-[12px] font-medium text-[#13294B] focus:border-[#13294B] focus:outline-none"
                            >
                              <option value={5}>5.0 Stars</option>
                              <option value={4.9}>4.9 Stars</option>
                              <option value={4}>4.0 Stars</option>
                              <option value={3}>3.0 Stars</option>
                              <option value={2}>2.0 Stars</option>
                              <option value={1}>1.0 Star</option>
                            </select>
                          </div>

                          <input
                            type="text"
                            required
                            value={reviewTitle}
                            onChange={(e) => setReviewTitle(e.target.value)}
                            placeholder="Review headline"
                            className="w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3 py-2 text-[13px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          />
                          <textarea
                            rows={2}
                            required
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="Share how this piece carries for your everyday use..."
                            className="w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3 py-2 text-[13px] text-[#13294B] focus:border-[#13294B] focus:outline-none"
                          />

                          {reviewError && (
                            <p className="text-[12px] font-medium text-[#8B261D]">
                              {reviewError}
                            </p>
                          )}
                          {reviewSuccess && (
                            <p className="text-[12px] font-medium text-[#13294B]">
                              {reviewSuccess}
                            </p>
                          )}

                          <button
                            type="submit"
                            className="rounded-full border border-[#13294B] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                          >
                            Post Review
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmitCart} className="mt-7 pt-2">
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#13294B] px-6 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
                >
                  {product.id === 'personalized-leather-tag'
                    ? 'Add to Cart — Customize in Studio'
                    : `Add to Cart — ₱${product.price.toLocaleString('en-PH')}`}
                </button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
