export function SectionDivider() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#F9EEE0] via-[#F3E4D0]/45 to-[#F9EEE0] py-6 md:py-8"
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-center px-6 md:px-12 lg:px-14">
        {/* Left tapering double hairline */}
        <div className="flex flex-1 flex-col items-end gap-[3px]">
          <span className="block h-px w-full bg-gradient-to-r from-transparent via-[#13294B]/18 to-[#C98B5B]/55" />
          <span className="block h-px w-3/4 bg-gradient-to-r from-transparent via-[#C98B5B]/25 to-[#13294B]/22" />
        </div>

        {/* Center Consistent Filipino Sun Ornament */}
        <div className="mx-4 flex shrink-0 items-center gap-2.5 text-[#C98B5B] sm:mx-6 sm:gap-3.5">
          <svg viewBox="0 0 12 12" className="h-2 w-2 text-[#13294B]/35">
            <rect
              x="6"
              y="1"
              width="7"
              height="7"
              transform="rotate(45 6 1)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>

          <svg viewBox="0 0 36 36" className="h-6 w-6 text-[#C98B5B]">
            <circle
              cx="18"
              cy="18"
              r="4.2"
              fill="#F2B134"
              fillOpacity="0.25"
              stroke="#13294B"
              strokeOpacity="0.55"
              strokeWidth="1.1"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
              <line
                key={angle}
                x1="18"
                y1="4.5"
                x2="18"
                y2="9.5"
                stroke="#C98B5B"
                strokeWidth="1.25"
                strokeLinecap="round"
                transform={`rotate(${angle} 18 18)`}
              />
            ))}
          </svg>

          <svg viewBox="0 0 12 12" className="h-2 w-2 text-[#13294B]/35">
            <rect
              x="6"
              y="1"
              width="7"
              height="7"
              transform="rotate(45 6 1)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        {/* Right tapering double hairline */}
        <div className="flex flex-1 flex-col items-start gap-[3px]">
          <span className="block h-px w-full bg-gradient-to-l from-transparent via-[#13294B]/18 to-[#C98B5B]/55" />
          <span className="block h-px w-3/4 bg-gradient-to-l from-transparent via-[#C98B5B]/25 to-[#13294B]/22" />
        </div>
      </div>
    </div>
  );
}
