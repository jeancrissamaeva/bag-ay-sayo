import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { CITY_STORES, CityStoreGroup } from '../data/locations';
import { PhilippinesMap } from './PhilippinesMap';

export function LocationsSection() {
  const [activeId, setActiveId] = useState<CityStoreGroup['id']>('manila');
  const prefersReducedMotion = useReducedMotion();
  const activeCity =
    CITY_STORES.find((s) => s.id === activeId) ?? CITY_STORES[0];

  return (
    <section
      id="locations"
      className="bg-[#F9EEE0] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-14">
        {/* Section Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C98B5B]">
              Physical Boutiques &amp; Google Map Directions
            </p>
            <h2 className="mt-2 font-serif text-4xl font-normal tracking-[-0.01em] text-[#13294B] sm:text-5xl">
              Visit us across the Philippines.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#13294B]/75">
              Manila shipping starts at ₱50, Cebu &amp; Davao at ₱150, and Cagayan
              de Oro at ₱200—or pick up your order free at any physical branch.
            </p>
          </div>

          {/* City Filter Tabs */}
          <div
            role="tablist"
            aria-label="Select Bag-ay Sa'yo physical city"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5"
          >
            {CITY_STORES.map((loc) => {
              const isSelected = loc.id === activeId;
              return (
                <button
                  key={loc.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(loc.id)}
                  className={`relative pb-2 text-[14.5px] font-medium whitespace-nowrap transition-colors sm:text-[15.5px] ${
                    isSelected
                      ? 'text-[#13294B]'
                      : 'text-[#13294B]/60 hover:text-[#13294B]'
                  }`}
                >
                  {loc.city}
                  {isSelected && (
                    <motion.span
                      layoutId="locations-tab-underline"
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C98B5B]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-[#13294B]/18 via-[#C98B5B]/35 to-transparent"
          />
        </motion.div>

        {/* Interactive Archipelago Map + Google Maps Directions Cards */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Left: Interactive Philippine Store Network Map */}
          <div className="flex flex-col justify-between border border-[#13294B]/12 bg-[#F3E4D0]/65 p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#13294B]/10 pb-4">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                  Store Network
                </p>
                <p className="mt-0.5 font-serif text-2xl font-normal text-[#13294B]">
                  Manila · Cebu · Davao · CDO
                </p>
              </div>
              <span className="text-[12px] font-medium tabular-nums text-[#13294B]/65">
                Pickup: ₱0
              </span>
            </div>

            {/* Detailed Cartographic Philippine Archipelago Map */}
            <div className="relative my-5 flex items-center justify-center">
              <PhilippinesMap
                stores={CITY_STORES}
                activeId={activeId}
                onSelect={setActiveId}
              />
            </div>

            {/* Quick City Selector & Shipping Minimums */}
            <div className="grid grid-cols-2 gap-2 border-t border-[#13294B]/10 pt-4">
              {CITY_STORES.map((loc) => {
                const selected = loc.id === activeId;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => setActiveId(loc.id)}
                    className={`flex items-center justify-between border px-3 py-2 text-left text-[12px] transition-colors ${
                      selected
                        ? 'border-[#13294B] bg-[#13294B] text-[#F9EEE0]'
                        : 'border-[#13294B]/18 text-[#13294B] hover:border-[#13294B]'
                    }`}
                  >
                    <span className="font-medium truncate">{loc.city}</span>
                    <span className="tabular-nums opacity-80">
                      Min ₱{loc.hubRate}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Branches & Google Maps Open Directions */}
          <div className="flex flex-col justify-between border border-[#13294B]/12 bg-[#F9EEE0] p-7 sm:p-9 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCity.id}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }
                }
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#13294B]/10 pb-5">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                      {activeCity.city} · {activeCity.regionLabel}
                    </p>
                    <h3 className="mt-1.5 font-serif text-3xl font-normal text-[#13294B]">
                      {activeCity.branches.length > 1
                        ? `${activeCity.city} Branches`
                        : activeCity.branches[0].branchName}
                    </h3>
                  </div>
                  <span className="text-[12.5px] font-medium tabular-nums text-[#13294B]/75">
                    Min Shipping: ₱{activeCity.hubRate} · {activeCity.estimatedDays}
                  </span>
                </div>

                {/* Branch List */}
                <div className="mt-6 divide-y divide-[#13294B]/10">
                  {activeCity.branches.map((branch) => {
                    const mapsHref = `https://www.google.com/maps/dir/?api=1&destination=${branch.mapsQuery}`;
                    return (
                      <div
                        key={branch.id}
                        className="flex flex-col justify-between gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-baseline gap-2.5">
                            <h4 className="font-serif text-2xl font-normal text-[#13294B]">
                              {branch.branchName}
                            </h4>
                            {branch.isMainBranch && activeCity.branches.length > 1 && (
                              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#C98B5B]">
                                · Main Branch
                              </span>
                            )}
                          </div>

                          <div className="flex items-start gap-2.5 text-[13.5px] text-[#13294B]/80">
                            <MapPin
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#C98B5B]"
                              strokeWidth={1.6}
                            />
                            <span>
                              {branch.address}, {branch.postalCode}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-[#13294B]/70">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock
                                className="h-3.5 w-3.5 text-[#C98B5B]"
                                strokeWidth={1.6}
                              />
                              {branch.hours}
                            </span>
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                              <Phone
                                className="h-3.5 w-3.5 text-[#C98B5B]"
                                strokeWidth={1.6}
                              />
                              {branch.phone}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0">
                          <a
                            href={mapsHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2.5 rounded-full border border-[#13294B] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#13294B] transition-colors hover:bg-[#13294B] hover:text-[#F9EEE0] whitespace-nowrap"
                          >
                            <span>Open Directions</span>
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#13294B]/10 pt-5 text-[13px] text-[#13294B]/70">
              <span>
                Google Maps directions open directly in a new tab for turn-by-turn
                navigation.
              </span>
              <span className="font-medium text-[#13294B]">
                Free Pickup at All 6 Branches
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
