interface BrandLogoProps {
  showTagline?: boolean;
  inverted?: boolean;
  size?: 'sm' | 'md';
}

export function BrandLogo({
  showTagline = false,
  inverted = false,
  size = 'md',
}: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          className={
            inverted
              ? 'fill-[#1B2D2A] stroke-[#2A403B]'
              : 'fill-[#0F4C45] dark:fill-[#1B2D2A]'
          }
          strokeWidth="1"
        />
        {/* Serving cloche / dome motif */}
        <path
          d="M10 25C10 19.4772 14.4772 15 20 15C25.5228 15 30 19.4772 30 25H10Z"
          stroke={inverted ? '#83CBB8' : '#FAF7F0'}
          className={!inverted ? 'dark:stroke-[#83CBB8]' : undefined}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Connected node / steam finial */}
        <circle
          cx="20"
          cy="11.5"
          r="2.25"
          className={inverted ? 'fill-[#FFB45E]' : 'fill-[#E8893A] dark:fill-[#FFB45E]'}
        />
        {/* Base tray hairline */}
        <path
          d="M8.5 28.5H31.5"
          className={inverted ? 'stroke-[#FFB45E]' : 'stroke-[#E8893A] dark:stroke-[#FFB45E]'}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-base sm:text-[17px] font-bold tracking-tight whitespace-nowrap ${
            inverted
              ? 'text-[#F4F3EC]'
              : 'text-[#172322] dark:text-[#F4F3EC]'
          }`}
        >
          API Restaurant
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap ${
              inverted
                ? 'text-[#AFBDB6]'
                : 'text-[#66736E] dark:text-[#AFBDB6]'
            }`}
          >
            Powered by API Devs
          </span>
        )}
      </div>
    </div>
  );
}
