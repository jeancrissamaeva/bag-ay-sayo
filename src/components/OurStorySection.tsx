import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { OFFICIAL_TAGLINE, SUPPORTIVE_TAGLINE } from '../data/catalog';

const STORY_PLATES = [
  {
    id: 'artisans',
    label: 'Our Artisans',
    image: './assets/aistudio/Our_Story_70466b98.png',
    alt: 'Filipino leathercrafter hand-tooling vegetable-tanned leather beside a traditional weaver operating a wooden handloom',
    caption:
      'In workshops across the Philippines, master leather artisans and handloom weavers work side by side—uniting patience, skill, and heritage.',
  },
  {
    id: 'store',
    label: 'Our Atelier',
    image: './assets/aistudio/Brand_Store_3eff63a0.png',
    alt: "Bag-ay Sa'yo flagship retail space showcasing woven totes, satchels, and leather goods on warm travertine and timber shelves",
    caption:
      "Inside the Bag-ay Sa'yo studio—where accessible everyday carry meets warm Filipino hospitality.",
  },
  {
    id: 'womens',
    label: "Women's Lookbook",
    image: './assets/aistudio/Women_s_Collection_573fc48c.jpeg',
    alt: "Bag-ay Sa'yo Women's Collection featuring woven solihiya totes, drawstring bucket bag, personalized name tag, and handcrafted charms",
    caption:
      'Handwoven heritage paired with contemporary grace, Capiz inlays, and sun-cast brass charms.',
  },
  {
    id: 'mens',
    label: "Men's & Unisex Lookbook",
    image: './assets/aistudio/Gemini_Generated_Image_uqis5luqis5luqis_103cc86d.jpeg',
    alt: "Bag-ay Sa'yo Men's and Unisex Collection featuring the Okir leather messenger, Ilokano inabel briefcase and tote, Bukidnon abaca duffel, commuter backpack, sling bag, personalized tags, and brass sunburst charm chain",
    caption:
      'Structured travel and work companions crafted from Ilokano inabel, Bukidnon abaca, and vegetable-tanned leather.',
  },
] as const;

export function OurStorySection() {
  const [activePlate, setActivePlate] =
    useState<(typeof STORY_PLATES)[number]['id']>('artisans');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const activeIndex = STORY_PLATES.findIndex((p) => p.id === activePlate);
  const plate = STORY_PLATES[activeIndex >= 0 ? activeIndex : 0];

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (activeIndex + 1) % STORY_PLATES.length;
        setActivePlate(STORY_PLATES[nextIdx].id);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx =
          (activeIndex - 1 + STORY_PLATES.length) % STORY_PLATES.length;
        setActivePlate(STORY_PLATES[prevIdx].id);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, activeIndex]);

  return (
    <section
      id="our-story"
      className="bg-[#F9EEE0] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-14">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Narrative */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-5"
          >
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C98B5B]">
                Our Story · Rooted in Filipino Hands
              </p>
              <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.08] tracking-[-0.01em] text-[#13294B] sm:text-5xl">
                Woven by local hands. Built on hard work and Bayanihan.
              </h2>

              <div className="mt-7 space-y-5 text-[15px] leading-[1.75] text-[#13294B]/80">
                <p>
                  <span className="font-medium text-[#13294B]">Bag-ay Sa'yo</span>{' '}
                  begins with a simple, warm promise:{' '}
                  <em className="font-serif text-[17px] italic">bagay sa'yo</em>—made
                  for how you actually live, work, and move. Every piece pays tribute
                  to the traditional Filipino{' '}
                  <em className="font-serif text-[17px] italic">bayong</em>, once
                  woven by hand to carry a family's daily harvest and livelihood.
                </p>

                <p>
                  Behind every bag are Filipino workers—especially local and
                  traditional artisans who keep regional craft alive: northern
                  handloom{' '}
                  <em className="font-serif text-[17px] italic">inabel</em> weavers,
                  provincial{' '}
                  <em className="font-serif text-[17px] italic">buri</em>,{' '}
                  <em className="font-serif text-[17px] italic">abaca</em>, and{' '}
                  <em className="font-serif text-[17px] italic">solihiya</em> cane
                  weavers, Visayan Capiz shell makers, and skilled Filipino
                  leatherworkers who measure every stitch by eye and hand.
                </p>

                <div className="relative grid grid-cols-1 gap-6 py-5 sm:grid-cols-2">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-[#C98B5B]/45 via-[#13294B]/15 to-transparent"
                  />
                  <div>
                    <h3 className="font-serif text-xl font-normal text-[#13294B]">
                      Hard Work (Sipag at Tiyaga)
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#13294B]/75">
                      Honoring honest, unhurried craft—hours spent stripping palm
                      leaves, threading wooden looms, and hand-braiding full-grain
                      leather so every piece endures daily use.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-normal text-[#13294B]">
                      Bayanihan
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#13294B]/75">
                      No bag is made alone. Rural weaving families, local leather
                      workshops, and finishing artisans share the work—turning
                      heritage skills into steady, dignified livelihoods.
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-[#C98B5B]/45 via-[#13294B]/15 to-transparent"
                  />
                </div>

                <p className="text-[14.5px] font-medium text-[#13294B]">
                  {OFFICIAL_TAGLINE} {SUPPORTIVE_TAGLINE}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Editorial Photography Frame (Tabs Above Photo, Click Photo to Enlarge) */}
          <div className="flex flex-col lg:col-span-7">
            {/* Lookbook & Workshop Plate Switcher (Above the Picture) */}
            <div className="mb-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#C98B5B]">
                Explore Our World
              </p>
              <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-2.5">
                {STORY_PLATES.map((item) => {
                  const isActive = item.id === activePlate;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActivePlate(item.id)}
                      className={`relative pb-1.5 text-[14.5px] font-medium transition-colors sm:text-[15px] ${
                        isActive
                          ? 'text-[#13294B]'
                          : 'text-[#13294B]/55 hover:text-[#13294B]'
                      }`}
                    >
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="story-plate-underline"
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C98B5B]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Enlarge photo: ${plate.label}`}
              className="group relative aspect-[16/10] w-full flex-1 overflow-hidden border border-[#13294B]/10 bg-[#F9EEE0] text-left focus-visible:rounded-sm"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={plate.id}
                  src={plate.image}
                  alt={plate.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.02 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </AnimatePresence>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center border border-[#13294B]/15 bg-[#F9EEE0]/90 text-[#13294B] opacity-85 shadow-sm transition-all duration-200 group-hover:scale-105 group-hover:bg-[#13294B] group-hover:text-[#F9EEE0]"
              >
                <Expand className="h-4 w-4" strokeWidth={1.6} />
              </span>
            </button>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <p className="text-[13px] text-[#13294B]/70">{plate.caption}</p>
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="shrink-0 text-[11px] font-medium uppercase tracking-[0.12em] text-[#C98B5B] underline decoration-[#C98B5B]/40 underline-offset-4 hover:text-[#13294B]"
              >
                View Full Photo
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Enlarged Full-Picture Lightbox Popup */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${plate.label} enlarged preview`}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#13294B]/80 p-4 backdrop-blur-sm sm:p-8"
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.96, y: 10 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.98, y: 6 }
              }
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden bg-[#F9EEE0] shadow-2xl"
            >
              {/* Lightbox Header */}
              <div className="flex items-center justify-between border-b border-[#13294B]/12 px-5 py-3.5 sm:px-7">
                <div>
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                    Explore Our World
                  </p>
                  <h3 className="font-serif text-xl font-normal text-[#13294B] sm:text-2xl">
                    {plate.label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close enlarged photo"
                  className="flex h-9 w-9 items-center justify-center text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>

              {/* Full Uncropped Photo Stage */}
              <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#F3E4D0]/45 p-3 sm:p-6">
                <img
                  src={plate.image}
                  alt={plate.alt}
                  referrerPolicy="no-referrer"
                  className="max-h-[66vh] w-auto max-w-full object-contain shadow-[0_18px_36px_rgba(19,41,75,0.16)]"
                />

                <button
                  type="button"
                  onClick={() => {
                    const prevIdx =
                      (activeIndex - 1 + STORY_PLATES.length) %
                      STORY_PLATES.length;
                    setActivePlate(STORY_PLATES[prevIdx].id);
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#13294B]/15 bg-[#F9EEE0]/90 text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                >
                  <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (activeIndex + 1) % STORY_PLATES.length;
                    setActivePlate(STORY_PLATES[nextIdx].id);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#13294B]/15 bg-[#F9EEE0]/90 text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0]"
                >
                  <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>

              {/* Lightbox Footer Caption & Switcher */}
              <div className="flex flex-col justify-between gap-3 border-t border-[#13294B]/12 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
                <p className="text-[13px] leading-relaxed text-[#13294B]/80">
                  {plate.caption}
                </p>
                <div className="flex shrink-0 flex-wrap gap-3">
                  {STORY_PLATES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActivePlate(item.id)}
                      className={`text-[11px] font-medium uppercase tracking-[0.1em] transition-colors ${
                        item.id === activePlate
                          ? 'text-[#13294B] underline underline-offset-4'
                          : 'text-[#13294B]/50 hover:text-[#13294B]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
