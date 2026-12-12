interface BrandLogoProps {
  className?: string;
}

export default function BrandLogo({ className = 'h-9 w-9' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id="pilihmanayah-bag-grad"
          x1="6"
          y1="8"
          x2="32"
          y2="37"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
        <linearGradient
          id="pilihmanayah-sparkle-grad"
          x1="28"
          y1="2.5"
          x2="38"
          y2="12.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
      </defs>

      {/* Shopping Bag Handle */}
      <path
        d="M14 13.5V10.5C14 7.73858 16.2386 5.5 19 5.5C21.7614 5.5 24 7.73858 24 10.5V13.5"
        stroke="url(#pilihmanayah-bag-grad)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      {/* Minimalist Shopping Bag Body */}
      <path
        d="M8.5 14.5C8.5 13.3954 9.39543 12.5 10.5 12.5H27.5C28.6046 12.5 29.5 13.3954 29.5 14.5L31 32.3C31.14 34.25 29.6 35.9 27.64 35.9H10.36C8.4 35.9 6.86 34.25 7 32.3L8.5 14.5Z"
        fill="url(#pilihmanayah-bag-grad)"
      />

      {/* Centered Question Mark "?" */}
      <path
        d="M15.75 20.6C15.75 18.8 17.2 17.5 19.1 17.5C21 17.5 22.35 18.7 22.35 20.35C22.35 21.65 21.55 22.4 20.35 23.05C19.45 23.55 19.1 24.05 19.1 25.05V25.55"
        stroke="#FFFFFF"
        strokeWidth="2.45"
        strokeLinecap="round"
      />
      <circle cx="19.1" cy="29.4" r="1.45" fill="#FFFFFF" />

      {/* AI Sparkle Top-Right */}
      <path
        d="M33 2.5L34.2 6.3L38 7.5L34.2 8.7L33 12.5L31.8 8.7L28 7.5L31.8 6.3L33 2.5Z"
        fill="url(#pilihmanayah-sparkle-grad)"
      />
    </svg>
  );
}
