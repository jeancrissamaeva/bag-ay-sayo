import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  HERO_SLIDES,
  OFFICIAL_TAGLINE,
  PRODUCTS,
  SUPPORTIVE_TAGLINE,
} from '../data/catalog';

interface HeroCarouselProps {
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onDiscoverClick: (productId: string) => void;
}

export function HeroCarousel({
  activeIndex,
  onChangeIndex,
  onDiscoverClick,
}: HeroCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const totalSlides = HERO_SLIDES.length;
  const currentSlide = HERO_SLIDES[activeIndex];
  const linkedProduct = PRODUCTS.find(
    (p) => p.id === currentSlide.linkedProductId
  );

  const goNext = useCallback(() => {
    onChangeIndex((activeIndex + 1) % totalSlides);
  }, [activeIndex, onChangeIndex, totalSlides]);

  const goPrev = useCallback(() => {
    onChangeIndex((activeIndex - 1 + totalSlides) % totalSlides);
  }, [activeIndex, onChangeIndex, totalSlides]);

  const handleManualChange = (index: number) => {
    setIsPaused(true);
    onChangeIndex(index);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setIsPaused(true);
        goNext();
      } else if (e.key === 'ArrowLeft') {
        setIsPaused(true);
        goPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev]);

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      onChangeIndex((activeIndex + 1) % totalSlides);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, onChangeIndex, prefersReducedMotion, totalSlides]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      setIsPaused(true);
      if (dx < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Bag-ay Sa'yo pieces"
      onMouseEnter={() => setIsPaused(true)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden bg-[#F9EEE0] lg:min-h-[600px]"
    >
      <div className="mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pb-10 pt-6 md:px-12 lg:px-14 lg:pb-12 lg:pt-8">
        {/* Main Two-Column Editorial Stage */}
        <div className="grid flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* LEFT SIDE: Framed Studio Mockup Photograph + Quick Switch Thumbnails */}
          <div className="flex flex-col items-center lg:col-span-6 lg:items-start">
            <div className="relative w-full max-w-[540px] lg:max-w-[660px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, scale: 0.97, y: 8 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.985, y: -6 }
                  }
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full"
                >
                  <button
                    type="button"
                    onClick={() => onDiscoverClick(currentSlide.linkedProductId)}
                    aria-label={`Inspect ${currentSlide.productTitle}`}
                    className="group relative block aspect-[16/10] w-full overflow-hidden border border-[#13294B]/12 bg-[#F3E4D0] shadow-[0_22px_44px_rgba(19,41,75,0.11)] focus-visible:rounded-sm"
                  >
                    {currentSlide.showFullFrame ? (
                      <>
                        <img
                          src={currentSlide.image}
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 h-full w-full scale-110 object-cover object-center blur-2xl brightness-95 saturate-110"
                        />
                        <img
                          src={currentSlide.image}
                          alt={currentSlide.imageAlt}
                          referrerPolicy="no-referrer"
                          className="relative z-10 mx-auto h-full w-auto max-w-full object-contain transition-transform duration-700 ease-out [mask-image:linear-gradient(to_right,transparent,black_9%,black_91%,transparent)] group-hover:scale-[1.03]"
                        />
                      </>
                    ) : (
                      <img
                        src={currentSlide.image}
                        alt={currentSlide.imageAlt}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                          currentSlide.imagePosition ?? 'object-center'
                        }`}
                      />
                    )}
                  </button>

                  <div className="mt-3 flex items-center justify-between gap-4 text-[12px] text-[#13294B]/75">
                    <span className="truncate font-medium text-[#13294B]">
                      {currentSlide.productTitle}
                    </span>
                    {linkedProduct && (
                      <button
                        type="button"
                        onClick={() => onDiscoverClick(currentSlide.linkedProductId)}
                        className="shrink-0 font-medium tabular-nums text-[#C98B5B] underline decoration-[#C98B5B]/40 underline-offset-4 transition-colors hover:text-[#13294B]"
                      >
                        ₱{linkedProduct.price.toLocaleString('en-PH')} · Inspect Piece
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Interactive Featured Bag Thumbnail Strip */}
              <div className="mt-4 grid grid-cols-5 gap-2.5">
                {HERO_SLIDES.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => handleManualChange(idx)}
                      aria-label={`View ${slide.productTitle}`}
                      className={`group relative aspect-[4/3] overflow-hidden border transition-all duration-300 ${
                        isActive
                          ? 'border-[#13294B] ring-1 ring-[#13294B] opacity-100'
                          : 'border-[#13294B]/12 opacity-60 hover:opacity-95'
                      }`}
                    >
                      {slide.showFullFrame ? (
                        <>
                          <img
                            src={slide.image}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 h-full w-full scale-110 object-cover object-center blur-md brightness-95"
                          />
                          <img
                            src={slide.image}
                            alt={slide.productTitle}
                            referrerPolicy="no-referrer"
                            className="relative z-10 mx-auto h-full w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        </>
                      ) : (
                        <img
                          src={slide.image}
                          alt={slide.productTitle}
                          referrerPolicy="no-referrer"
                          className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                            slide.imagePosition ?? 'object-center'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Dominant Three-Line Editorial Serif Headline + Consistent Taglines */}
          <div className="flex flex-col justify-center lg:col-span-6 lg:pl-6 xl:pl-10">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#C98B5B]">
              30% Off First Purchase (Min. ₱2,000) · Bags from ₱300 · Free Charm at ₱1,000+
            </p>

            <div className="flex min-h-[145px] w-full items-center sm:min-h-[195px] lg:min-h-[245px]">
              <AnimatePresence mode="wait">
                <motion.h1
                  key={currentSlide.id}
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }
                  }
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  className="font-serif text-[clamp(2.5rem,5.5vw,5.6rem)] font-normal uppercase leading-[0.92] tracking-[-0.015em] text-[#13294B]"
                >
                  {currentSlide.headlineLines.map((line, lineIdx) => (
                    <motion.span
                      key={lineIdx}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 10 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.36,
                        delay: prefersReducedMotion ? 0 : lineIdx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="block sm:whitespace-nowrap"
                    >
                      {line}
                    </motion.span>
                  ))}
                </motion.h1>
              </AnimatePresence>
            </div>

            {/* Consistent Official & Supportive Brand Taglines */}
            <div className="mt-5 border-t border-[#13294B]/12 pt-5">
              <p className="font-serif text-[22px] font-normal leading-snug text-[#13294B] sm:text-[27px]">
                {OFFICIAL_TAGLINE}{' '}
                <span className="italic text-[#C98B5B]">
                  {SUPPORTIVE_TAGLINE}
                </span>
              </p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentSlide.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="mt-1.5 text-[14px] leading-relaxed text-[#13294B]/75"
                >
                  {currentSlide.description}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: Outlined CTA (Left) & Pagination (Center) */}
        <div className="relative mt-8 flex flex-col items-start justify-between gap-6 border-t border-[#13294B]/10 pt-5 lg:mt-10 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="#collection"
              className="inline-flex items-center gap-3 rounded-full border border-[#13294B] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#13294B] transition-all duration-200 hover:bg-[#13294B] hover:text-[#F9EEE0] whitespace-nowrap"
            >
              <span>DISCOVER THE COLLECTION</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
            <a
              href="#locations"
              className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#13294B]/75 underline decoration-[#13294B]/25 underline-offset-4 transition-colors hover:text-[#13294B] whitespace-nowrap"
            >
              Manila · Cebu · Davao · Cagayan de Oro
            </a>
          </div>

          {/* Five Minimal Horizontal Pagination Indicators */}
          <div
            role="tablist"
            aria-label="Hero slide pagination"
            className="flex items-center gap-2.5 self-center lg:self-auto"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide ${idx + 1}: ${slide.productTitle}`}
                  onClick={() => handleManualChange(idx)}
                  className="flex h-7 items-center px-0.5 focus-visible:rounded-sm"
                >
                  <span
                    className={`block h-[3px] w-7 rounded-full transition-colors duration-200 ${
                      isActive
                        ? 'bg-[#F2B134]'
                        : 'bg-[#13294B]/18 hover:bg-[#13294B]/40'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Left Previous-Slide Arrow */}
      <button
        type="button"
        onClick={() => {
          setIsPaused(true);
          goPrev();
        }}
        aria-label="Previous slide"
        className="absolute left-1 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center text-[#13294B]/35 transition-colors hover:text-[#13294B] md:flex lg:left-3"
      >
        <ChevronLeft className="h-7 w-7" strokeWidth={1.25} />
      </button>

      {/* Right Edge Next-Slide Arrow */}
      <button
        type="button"
        onClick={() => {
          setIsPaused(true);
          goNext();
        }}
        aria-label="Next slide"
        className="absolute right-1 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center text-[#13294B]/75 transition-colors hover:text-[#13294B] lg:right-3"
      >
        <ChevronRight className="h-7 w-7" strokeWidth={1.25} />
      </button>
    </section>
  );
}
