import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BagProduct, PRODUCTS } from '../data/catalog';

interface CraftSectionProps {
  onAddCustomTag: (product: BagProduct, monogram: string, variant: string) => void;
}

const CRAFT_GALLERY = [
  {
    id: 'tags',
    label: 'Personalized Tags (₱200)',
    image: './assets/aistudio/image_9ba55530.png',
    alt: 'Personalized leather luggage tags in Tan, Olive, Midnight Navy, Sand, and Oxblood with blind-debossed names and antique brass buckle straps',
    caption:
      'Custom blind-debossed full-grain leather bag tags at ₱200—available in 12 signature hide colors (including Pink & Blue), 6 emblem options (or No Design), and 5 lettering styles.',
  },
  {
    id: 'charms',
    label: 'Filipino Charms (Free at ₱1,000+)',
    image: './assets/aistudio/Bag_Charms_9d75c585.jpeg',
    alt: 'Collection of Filipino-inspired charms including brass sunburst link chain, woven palm leaf star, and artisanal cotton tassels',
    caption:
      'Handcrafted brass sunburst chains, woven buri palm stars, and abaniko tassels (₱250 standalone, or 1 included FREE with any ₱1,000+ purchase).',
  },
  {
    id: 'full-suite',
    label: 'Complete Packaging Suite',
    image: './assets/aistudio/Full_Packaging_97e89050.png',
    alt: "Complete Bag-ay Sa'yo packaging suite featuring paper carrier bag, unbleached cotton dust bag, ribbon box, woven bucket bag, tags, and charms",
    caption:
      'Eco-conscious abaca and cotton materials, durable stitching, protective storage, personalized details, and distinctive Filipino identity.',
  },
  {
    id: 'dust-bag',
    label: 'Unbleached Dust Bag',
    image: './assets/aistudio/Dust_Bag_8a12dc93.png',
    alt: "Bag-ay Sa'yo breathable unbleached cotton drawstring dust bag protecting natural weaves and leather",
    caption:
      'Every bag ships with a breathable, unbleached cotton drawstring dust bag to protect natural palm weaves and leather patina between uses.',
  },
] as const;

const TAG_TONES = [
  {
    id: 'Leather Tan',
    bg: '#B46838',
    text: '#582B11',
    border: '#7E421D',
    stitch: '#D69A70',
    debossHighlight: 'rgba(255, 224, 195, 0.28)',
  },
  {
    id: 'Midnight Navy',
    bg: '#24344D',
    text: '#0F1827',
    border: '#142033',
    stitch: '#4D658A',
    debossHighlight: 'rgba(145, 175, 218, 0.22)',
  },
  {
    id: 'Banaue Olive',
    bg: '#5B6135',
    text: '#292D13',
    border: '#3E4322',
    stitch: '#848B59',
    debossHighlight: 'rgba(218, 224, 175, 0.22)',
  },
  {
    id: 'Warm Sand',
    bg: '#B8A48D',
    text: '#5C4B38',
    border: '#8E7B64',
    stitch: '#D7C7B4',
    debossHighlight: 'rgba(255, 250, 240, 0.36)',
  },
  {
    id: 'Oxblood',
    bg: '#662F28',
    text: '#2E100C',
    border: '#441B15',
    stitch: '#91544B',
    debossHighlight: 'rgba(225, 170, 160, 0.22)',
  },
  {
    id: 'Tablea Espresso',
    bg: '#3B261D',
    text: '#1C0F0A',
    border: '#24150F',
    stitch: '#66483A',
    debossHighlight: 'rgba(210, 175, 150, 0.2)',
  },
  {
    id: 'Capiz Ivory',
    bg: '#DFD5C5',
    text: '#6A5E4D',
    border: '#B8AC99',
    stitch: '#F5EFE5',
    debossHighlight: 'rgba(255, 255, 255, 0.55)',
  },
  {
    id: 'Sulu Teal',
    bg: '#234E52',
    text: '#10292C',
    border: '#163538',
    stitch: '#487B80',
    debossHighlight: 'rgba(165, 215, 218, 0.22)',
  },
  {
    id: 'Saffron Ochre',
    bg: '#C68B2C',
    text: '#5B3A08',
    border: '#936418',
    stitch: '#E2B05E',
    debossHighlight: 'rgba(255, 236, 190, 0.3)',
  },
  {
    id: 'Kamagong Black',
    bg: '#2B2D30',
    text: '#111214',
    border: '#191A1C',
    stitch: '#56595F',
    debossHighlight: 'rgba(180, 185, 195, 0.18)',
  },
  {
    id: 'Marilag Pink',
    bg: '#D89AA2',
    text: '#6E353E',
    border: '#AF7079',
    stitch: '#ECC0C6',
    debossHighlight: 'rgba(255, 235, 238, 0.42)',
  },
  {
    id: 'Manila Blue',
    bg: '#3B6E9C',
    text: '#173450',
    border: '#274E72',
    stitch: '#6B99C2',
    debossHighlight: 'rgba(205, 228, 250, 0.25)',
  },
] as const;

const TAG_ICONS = [
  { id: 'sun', label: 'Sun' },
  { id: 'shell', label: 'Shell' },
  { id: 'star', label: 'Star' },
  { id: 'flower', label: 'Flower' },
  { id: 'heart', label: 'Heart' },
  { id: 'initial', label: 'First Letter' },
  { id: 'none', label: 'No Design' },
] as const;

type TagIconId = (typeof TAG_ICONS)[number]['id'];

const TAG_FONTS = [
  {
    id: 'Classic Serif',
    fontFamily: '"Cormorant Garamond", Georgia, serif',
    letterSpacing: '0.1em',
    textTransform: 'uppercase' as const,
    fontSize: '12.5px',
    compactSize: '10.5px',
  },
  {
    id: 'Modern Sans',
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    letterSpacing: '0.12em',
    textTransform: 'uppercase' as const,
    fontSize: '10px',
    compactSize: '8.5px',
  },
  {
    id: 'Heritage Roman',
    fontFamily: '"Cinzel", Georgia, serif',
    letterSpacing: '0.12em',
    textTransform: 'uppercase' as const,
    fontSize: '10.5px',
    compactSize: '8.5px',
  },
  {
    id: 'Artisan Script',
    fontFamily: '"Caveat", cursive',
    letterSpacing: '0.03em',
    textTransform: 'none' as const,
    fontSize: '16px',
    compactSize: '13.5px',
  },
  {
    id: 'Monogram Press',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    letterSpacing: '0.14em',
    textTransform: 'uppercase' as const,
    fontSize: '10px',
    compactSize: '8.5px',
  },
] as const;

function TagEmblemSvg({
  icon,
  initialChar,
  fontFamily,
  inButton = false,
}: {
  icon: TagIconId;
  initialChar: string;
  fontFamily: string;
  inButton?: boolean;
}) {
  if (icon === 'none') {
    if (!inButton) return null;
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 opacity-75" aria-hidden="true">
        <circle
          cx="20"
          cy="20"
          r="11"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <line
          x1="12"
          y1="28"
          x2="28"
          y2="12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (icon === 'initial') {
    return (
      <span
        style={{ fontFamily }}
        className={`block font-normal leading-none select-none ${
          inButton ? 'text-[22px]' : 'text-[46px]'
        }`}
        aria-hidden="true"
      >
        {initialChar}
      </span>
    );
  }
  if (icon === 'sun') {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 opacity-90" aria-hidden="true">
        <circle
          cx="20"
          cy="20"
          r="6.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <line
            key={angle}
            x1="20"
            y1="5"
            x2="20"
            y2="10.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            transform={`rotate(${angle} 20 20)`}
          />
        ))}
      </svg>
    );
  }
  if (icon === 'shell') {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 opacity-90" aria-hidden="true">
        <path
          d="M20 31 C11 31 6 24 7 15 C9 9 14 7 20 7 C26 7 31 9 33 15 C34 24 29 31 20 31 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M15 31 L16 34 H24 L25 31"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <line x1="20" y1="7" x2="20" y2="31" stroke="currentColor" strokeWidth="1.2" />
        <line x1="13" y1="9" x2="18" y2="31" stroke="currentColor" strokeWidth="1.2" />
        <line x1="27" y1="9" x2="22" y2="31" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }
  if (icon === 'star') {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 opacity-90" aria-hidden="true">
        <path
          d="M20 5 L23.5 16.5 L35 20 L23.5 23.5 L20 35 L16.5 23.5 L5 20 L16.5 16.5 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="20" r="2.2" fill="currentColor" />
      </svg>
    );
  }
  if (icon === 'flower') {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9 opacity-90" aria-hidden="true">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse
            key={angle}
            cx="20"
            cy="11.5"
            rx="4"
            ry="6.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            transform={`rotate(${angle} 20 20)`}
          />
        ))}
        <circle cx="20" cy="20" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 opacity-90" aria-hidden="true">
      <path
        d="M20 33 C20 33 7 24.5 7 15.5 C7 11.2 10.4 8 14.5 8 C17.1 8 19.1 9.3 20 11 C20.9 9.3 22.9 8 25.5 8 C29.6 8 33 11.2 33 15.5 C33 24.5 20 33 20 33 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M14 16 L20 22 L26 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const MAX_TAG_CHARS = 25;

export function CraftSection({ onAddCustomTag }: CraftSectionProps) {
  const [activeGalleryId, setActiveGalleryId] =
    useState<(typeof CRAFT_GALLERY)[number]['id']>('tags');
  const [tagName, setTagName] = useState('MELISSA');
  const [tagTone, setTagTone] = useState<(typeof TAG_TONES)[number]>(TAG_TONES[0]);
  const [tagIcon, setTagIcon] = useState<(typeof TAG_ICONS)[number]>(TAG_ICONS[5]);
  const [tagFont, setTagFont] = useState<(typeof TAG_FONTS)[number]>(TAG_FONTS[0]);
  const prefersReducedMotion = useReducedMotion();

  const activeGallery =
    CRAFT_GALLERY.find((g) => g.id === activeGalleryId) ?? CRAFT_GALLERY[0];
  const displayLabel = tagName.trim() || 'YOUR NAME';
  const firstLetter = (displayLabel.match(/[A-Za-z0-9]/)?.[0] ?? 'M').toUpperCase();
  const isCompactName = displayLabel.length > 13;
  const tagProduct =
    PRODUCTS.find((p) => p.id === 'personalized-leather-tag') ?? PRODUCTS[0];

  return (
    <section
      id="craft"
      className="bg-[#F9EEE0] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-14">
        <div className="relative flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C98B5B]">
              Craft, Packaging &amp; Personalization
            </p>
            <h2 className="mt-2 font-serif text-4xl font-normal tracking-[-0.01em] text-[#13294B] sm:text-5xl">
              Small details. A style uniquely yours.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            {CRAFT_GALLERY.map((item) => {
              const isSelected = item.id === activeGalleryId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveGalleryId(item.id)}
                  className={`relative pb-2 text-[14.5px] font-medium whitespace-nowrap transition-colors sm:text-[15px] ${
                    isSelected
                      ? 'text-[#13294B]'
                      : 'text-[#13294B]/60 hover:text-[#13294B]'
                  }`}
                >
                  {item.label}
                  {isSelected && (
                    <motion.span
                      layoutId="craft-gallery-underline"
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
        </div>

        {/* Visual Showcase + Interactive Custom Tag Studio */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Left: Craft & Packaging Showcase Photo */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div className="aspect-[16/11] w-full overflow-hidden border border-[#13294B]/10 bg-[#F9EEE0] lg:h-full">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeGallery.id}
                  src={activeGallery.image}
                  alt={activeGallery.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.02 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>
            </div>
            <p className="mt-3 text-[14px] text-[#13294B]/75">
              {activeGallery.caption}
            </p>
          </div>

          {/* Right: Interactive Custom Name Tag Studio (₱200) */}
          <div
            id="custom-tag-studio"
            className="flex flex-col justify-between border border-[#13294B]/15 bg-[#F9EEE0] p-6 sm:p-7 lg:col-span-6"
          >
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C98B5B]">
                  Custom Leather Tag Studio
                </p>
                <span className="text-[15px] font-medium tabular-nums text-[#13294B]">
                  ₱200
                </span>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#13294B]/75">
                Choose from {TAG_TONES.length} hide colors, 6 emblem designs (or
                No Design), and 5 lettering fonts (up to {MAX_TAG_CHARS}{' '}
                characters).
              </p>

              {/* Animated Live Leather Tag Preview matching Reference Leatherwork */}
              <div className="my-5 flex items-center justify-center bg-[#F3E4D0]/55 py-6">
                <motion.div
                  key={`${tagTone.id}-${tagIcon.id}-${tagFont.id}`}
                  initial={
                    prefersReducedMotion ? false : { rotate: -1.5, scale: 0.97 }
                  }
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex flex-col items-center drop-shadow-[0_18px_24px_rgba(19,41,75,0.2)]"
                >
                  {/* Tall Buckled Leather Handle Strap Assembly */}
                  <div className="relative z-20 -mb-[26px] flex flex-col items-center">
                    {/* Upper Arched Leather Loop */}
                    <div
                      style={{
                        backgroundColor: tagTone.bg,
                        borderColor: tagTone.border,
                      }}
                      className="relative flex h-[48px] w-[26px] flex-col items-center justify-start rounded-t-full border-x border-t pt-2 shadow-sm transition-colors duration-300"
                    >
                      {/* Perimeter strap saddle-stitching */}
                      <span
                        style={{ borderColor: tagTone.stitch }}
                        className="pointer-events-none absolute inset-[3px] bottom-0 rounded-t-full border-x border-t border-dashed opacity-75"
                      />
                      {/* Subtle folded leather loop opening shadow */}
                      <span className="h-5 w-2 rounded-full bg-black/25 shadow-[inset_0_1px_2px_rgba(0,0,0,0.45)]" />
                    </div>

                    {/* Antique Brass Buckle */}
                    <div className="relative z-30 -mt-3 flex h-[22px] w-[34px] items-center justify-center rounded-[6px] border-[3px] border-[#9F813E] bg-[#13294B]/10 shadow-[0_2px_4px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,235,175,0.5)]">
                      {/* Center leather tongue passing under brass bar */}
                      <span
                        style={{ backgroundColor: tagTone.bg }}
                        className="h-full w-[16px] transition-colors duration-300"
                      />
                      <span className="absolute h-4 w-[2.5px] rounded-full bg-[#C4A55D] shadow-sm" />
                    </div>

                    {/* Elongated Stitched Neck & Pointed Strap Keeper Tip */}
                    <div
                      style={{
                        backgroundColor: tagTone.bg,
                        borderColor: tagTone.border,
                        clipPath:
                          'polygon(0 0, 100% 0, 100% 82%, 50% 100%, 0 82%)',
                      }}
                      className="relative z-20 -mt-1.5 h-[58px] w-[24px] border-x shadow-md transition-colors duration-300"
                    >
                      <span
                        style={{ borderColor: tagTone.stitch }}
                        className="pointer-events-none absolute inset-x-[3px] top-0 bottom-3 border-x border-dashed opacity-75"
                      />
                      <span
                        style={{ backgroundColor: tagTone.stitch }}
                        className="pointer-events-none absolute bottom-1.5 left-1/2 h-2 w-[1.5px] -translate-x-1/2 opacity-75"
                      />
                    </div>
                  </div>

                  {/* Arched Domed Leather Tag Body (Rounded Arch Top + Crisp Square Bottom Corners) */}
                  <div
                    style={{
                      backgroundColor: tagTone.bg,
                      color: tagTone.text,
                      borderColor: tagTone.border,
                      backgroundImage:
                        'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 0), radial-gradient(rgba(0,0,0,0.08) 1px, transparent 0)',
                      backgroundSize: '6px 6px',
                      backgroundPosition: '0 0, 3px 3px',
                    }}
                    className="relative z-10 flex h-[204px] w-[164px] flex-col items-center rounded-t-[82px] rounded-b-[6px] border px-4 pb-6 pt-9 shadow-[inset_0_1px_2px_rgba(255,255,255,0.22),inset_0_-3px_6px_rgba(0,0,0,0.25)] transition-colors duration-300"
                  >
                    {/* Inset Tonal Perimeter Saddle-Stitching */}
                    <span
                      style={{ borderColor: tagTone.stitch }}
                      className="pointer-events-none absolute inset-[6px] rounded-t-[76px] rounded-b-[3px] border border-dashed opacity-75"
                    />

                    {/* Recessed Horizontal Strap Keeper Slot */}
                    <div
                      style={{ borderColor: tagTone.stitch }}
                      className="absolute top-[22px] h-[6px] w-10 rounded-full border-b bg-black/45 shadow-[inset_0_1px_2px_rgba(0,0,0,0.7)]"
                    />

                    {/* Centered Blind-Debossed Emblem + Name Area */}
                    <div
                      style={{
                        textShadow: `0 1px 0 ${tagTone.debossHighlight}, 0 -0.7px 0.8px rgba(0,0,0,0.42)`,
                      }}
                      className="relative z-10 flex flex-1 flex-col items-center justify-center gap-1.5 pt-2 text-center"
                    >
                      {tagIcon.id !== 'none' && (
                        <div className="flex items-center justify-center">
                          <TagEmblemSvg
                            icon={tagIcon.id}
                            initialChar={firstLetter}
                            fontFamily={tagFont.fontFamily}
                          />
                        </div>
                      )}

                      <span
                        style={{
                          fontFamily: tagFont.fontFamily,
                          letterSpacing: tagFont.letterSpacing,
                          textTransform: tagFont.textTransform,
                          fontSize: isCompactName
                            ? tagFont.compactSize
                            : tagFont.fontSize,
                        }}
                        className="w-full break-words text-center font-medium leading-tight line-clamp-2"
                      >
                        {displayLabel}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Studio Controls */}
            <div className="space-y-4">
              {/* Name Input with 25-char limit */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="craft-tag-input"
                    className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70"
                  >
                    Name or Initials
                  </label>
                  <span className="text-[11px] tabular-nums text-[#13294B]/55">
                    {tagName.length}/{MAX_TAG_CHARS} chars
                  </span>
                </div>
                <input
                  id="craft-tag-input"
                  type="text"
                  maxLength={MAX_TAG_CHARS}
                  value={tagName}
                  onChange={(e) => setTagName(e.target.value)}
                  placeholder="Enter name (max 25 chars)"
                  className="mt-1.5 w-full border border-[#13294B]/20 bg-[#F9EEE0] px-3.5 py-2.5 text-[13px] tracking-[0.04em] text-[#13294B] placeholder:text-[#13294B]/40 focus:border-[#13294B] focus:outline-none"
                />
              </div>

              {/* 7 Emblem Options (Sun, Shell, Star, Flower, Heart, First Letter, No Design) */}
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70">
                  Emblem:{' '}
                  <span className="text-[#13294B]">
                    {tagIcon.id === 'none'
                      ? 'No Design (Name Only)'
                      : tagIcon.id === 'initial'
                        ? `First Letter (${firstLetter})`
                        : tagIcon.label}
                  </span>
                </p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {TAG_ICONS.map((icon) => {
                    const isSelected = icon.id === tagIcon.id;
                    return (
                      <button
                        key={icon.id}
                        type="button"
                        onClick={() => setTagIcon(icon)}
                        className={`flex flex-col items-center justify-center gap-1 border py-2 px-1 text-[10.5px] font-medium transition-colors ${
                          isSelected
                            ? 'border-[#13294B] bg-[#13294B] text-[#F9EEE0]'
                            : 'border-[#13294B]/18 text-[#13294B] hover:border-[#13294B]'
                        }`}
                      >
                        <span className="flex h-5 w-5 items-center justify-center scale-[0.52]">
                          <TagEmblemSvg
                            icon={icon.id}
                            initialChar={firstLetter}
                            fontFamily={tagFont.fontFamily}
                            inButton
                          />
                        </span>
                        <span className="max-w-full truncate">{icon.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5 Lettering Fonts */}
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70">
                  Lettering Font: <span className="text-[#13294B]">{tagFont.id}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {TAG_FONTS.map((font) => {
                    const isSelected = font.id === tagFont.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => setTagFont(font)}
                        style={{ fontFamily: font.fontFamily }}
                        className={`border px-3 py-1.5 text-[12px] transition-colors ${
                          isSelected
                            ? 'border-[#13294B] bg-[#13294B] text-[#F9EEE0]'
                            : 'border-[#13294B]/20 text-[#13294B] hover:border-[#13294B]'
                        }`}
                      >
                        {font.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 10 Leather Colors */}
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#13294B]/70">
                  Leather Shade ({TAG_TONES.length} Colors):{' '}
                  <span className="text-[#13294B]">{tagTone.id}</span>
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {TAG_TONES.map((tone) => {
                    const isSelected = tone.id === tagTone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => setTagTone(tone)}
                        aria-label={`Select ${tone.id} leather tag`}
                        title={tone.id}
                        style={{ backgroundColor: tone.bg }}
                        className={`h-7 w-7 rounded-full border-2 transition-transform ${
                          isSelected
                            ? 'scale-110 border-[#13294B] ring-2 ring-[#F2B134] ring-offset-2 ring-offset-[#F9EEE0]'
                            : 'border-black/15 hover:scale-105'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAddCustomTag(
                    tagProduct,
                    displayLabel,
                    `${tagTone.id} · ${
                      tagIcon.id === 'none'
                        ? 'No Design'
                        : tagIcon.id === 'initial'
                          ? `First Letter (${firstLetter})`
                          : `${tagIcon.label} Emblem`
                    } · ${tagFont.id}`
                  )
                }
                className="w-full rounded-full bg-[#13294B] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F9EEE0] transition-colors hover:bg-[#1e3c6d]"
              >
                Add Custom Tag to Cart — ₱200
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
