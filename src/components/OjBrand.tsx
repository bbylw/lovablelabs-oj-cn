import { useId } from "react";

export function OjLogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#161412" />
      <path
        d="M18 16H46L42.5 41.5C41.7 47.5 36.6 52 30.5 52H33.5C27.4 52 22.3 47.5 21.5 41.5L18 16Z"
        stroke="#FAF7F2"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M20.8 29C25 25.5 29.5 31.5 34.5 28C38 25.6 41.5 26.8 43.4 28.5L41.8 41.2C41.1 46.5 36.6 50.4 31.3 50.4H32.7C27.4 50.4 22.9 46.5 22.2 41.2L20.8 29Z"
        fill="#F25C05"
      />
      <circle cx="38" cy="18" r="4.5" fill="#FF8C42" />
    </svg>
  );
}

const HEART_PATH =
  "M6.89785 0C10.7074 0 13.7957 3.17898 13.7957 7.10046V9.79908H16.0913C19.9009 9.79908 22.9892 12.9781 22.9892 16.8995C22.9892 20.821 19.9009 24 16.0913 24H0V7.10046C0 3.17898 3.08827 0 6.89785 0Z";

export function LovableHeart({ size = 16 }: { size?: number }) {
  const id = useId();
  const clipId = `${id}-clip`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 23 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
          <path clipRule="evenodd" d={HEART_PATH} />
        </clipPath>
        <radialGradient id={`${id}-b`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(10.08 12.81) scale(27.38 27.79)">
          <stop offset="0" stopColor="#4B73FF" />
          <stop offset="0.7" stopColor="#4B73FF" stopOpacity="0.14" />
          <stop offset="1" stopColor="#4B73FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-p`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(11.79 4.04) scale(31.75 27.79)">
          <stop offset="0" stopColor="#FF66F4" />
          <stop offset="0.65" stopColor="#FF66F4" stopOpacity="0.26" />
          <stop offset="1" stopColor="#FF66F4" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-r`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(15.05 1.04) scale(27.38 25.85)">
          <stop offset="0" stopColor="#FF0105" />
          <stop offset="0.6" stopColor="#FF0105" stopOpacity="0.28" />
          <stop offset="1" stopColor="#FF0105" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-o`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(12.07 4.04) scale(21.17 21.42)">
          <stop offset="0" stopColor="#FE7B02" stopOpacity="0.97" />
          <stop offset="0.58" stopColor="#FE7B02" stopOpacity="0.16" />
          <stop offset="1" stopColor="#FE7B02" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="23" height="24" fill={`url(#${id}-b)`} />
        <rect width="23" height="24" fill={`url(#${id}-p)`} />
        <rect width="23" height="24" fill={`url(#${id}-r)`} />
        <rect width="23" height="24" fill={`url(#${id}-o)`} />
      </g>
    </svg>
  );
}
