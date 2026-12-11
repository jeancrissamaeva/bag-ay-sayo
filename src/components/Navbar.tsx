import { useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface NavbarProps {
  bagCount: number;
  accountName: string | null;
  onOpenSearch: () => void;
  onOpenBag: () => void;
  onOpenAccount: () => void;
  onResetHome: () => void;
}

export function Navbar({
  bagCount,
  accountName,
  onOpenSearch,
  onOpenBag,
  onOpenAccount,
  onResetHome,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const navLinkClass =
    'text-[14px] font-normal tracking-[0.01em] text-[#13294B] hover:text-[#C98B5B] transition-colors whitespace-nowrap shrink-0 relative after:content-[""] after:absolute after:left-0 after:-bottom-1 after:h-[1px] after:w-0 after:bg-[#13294B] hover:after:w-full after:transition-all after:duration-200';

  return (
    <header className="relative z-40 w-full bg-[#F9EEE0]">
      <div className="mx-auto flex h-[108px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:h-[124px] md:px-12 lg:px-14">
        {/* Mobile Menu Trigger */}
        <div className="flex items-center md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-11 w-11 items-center justify-center text-[#13294B] transition-colors hover:text-[#C98B5B]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.5} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {/* Desktop Left Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:gap-9 md:flex"
        >
          <a href="#collection" className={navLinkClass}>
            Shop
          </a>
          <a href="#our-story" className={navLinkClass}>
            Our Story
          </a>
          <a href="#craft" className={navLinkClass}>
            Craft
          </a>
          <a href="#locations" className={navLinkClass}>
            Locations
          </a>
        </nav>

        {/* Center Logo (Generously sized & unclipped transparent Brand Logo) */}
        <a
          href="#top"
          onClick={onResetHome}
          aria-label="Bag-ay Sa'yo Home"
          className="relative flex h-[96px] w-[126px] shrink-0 items-center justify-center transition-transform duration-300 hover:scale-[1.03] sm:h-[116px] sm:w-[164px] focus-visible:rounded-sm"
        >
          <img
            src="./assets/aistudio/Brand_Logo_Without_Background_84da605c.png"
            alt="Bag-ay Sa'yo — Bags & Leather Goods"
            referrerPolicy="no-referrer"
            className="pointer-events-none h-[108px] w-auto max-w-none -translate-y-[3%] object-contain sm:h-[146px]"
          />
        </a>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-5 lg:gap-6 shrink-0">
          <a href="#contact" className={`hidden md:inline-block ${navLinkClass}`}>
            Contact
          </a>
          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-[#13294B]/20 md:inline-block"
          />
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search collection"
            className="flex h-10 w-9 sm:w-10 items-center justify-center text-[#13294B] transition-colors hover:text-[#C98B5B]"
          >
            <Search className="h-[19px] w-[19px]" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={accountName ? `Account: ${accountName}` : 'Account or Sign In'}
            className="flex h-10 items-center gap-1.5 px-1.5 text-[#13294B] transition-colors hover:text-[#C98B5B]"
          >
            <User className="h-[19px] w-[19px]" strokeWidth={1.5} />
            {accountName && (
              <span className="hidden max-w-[96px] truncate text-[12px] font-medium lg:inline">
                {accountName.split(' ')[0]}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Shopping bag${bagCount > 0 ? `, ${bagCount} items` : ''}`}
            className="relative flex h-10 w-9 sm:w-10 items-center justify-center text-[#13294B] transition-colors hover:text-[#C98B5B]"
          >
            <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.5} />
            {bagCount > 0 && (
              <motion.span
                key={bagCount}
                initial={prefersReducedMotion ? false : { scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0.5 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#13294B] px-1 text-[10px] font-medium tabular-nums text-[#F9EEE0]"
              >
                {bagCount}
              </motion.span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-t border-[#13294B]/10 bg-[#F9EEE0] px-6 py-5 md:hidden"
          >
            <div className="flex flex-col gap-4">
              <a
                href="#collection"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[15px] font-medium text-[#13294B]"
              >
                Shop
              </a>
              <a
                href="#our-story"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[15px] font-medium text-[#13294B]"
              >
                Our Story
              </a>
              <a
                href="#craft"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[15px] font-medium text-[#13294B]"
              >
                Craft
              </a>
              <a
                href="#locations"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[15px] font-medium text-[#13294B]"
              >
                Locations (Manila · Cebu · Davao · CDO)
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[15px] font-medium text-[#13294B]"
              >
                Contact
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
      <div
        aria-hidden="true"
        className="mx-auto h-px max-w-[1440px] bg-gradient-to-r from-transparent via-[#13294B]/15 to-transparent"
      />
    </header>
  );
}
