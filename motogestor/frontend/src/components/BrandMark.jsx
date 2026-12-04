export default function BrandMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="3" y="12" width="58" height="40" rx="8" fill="#fff" />
      <path d="M3 20a8 8 0 0 1 8-8h42a8 8 0 0 1 8 8v4H3z" fill="#2456d6" />
      <path
        d="M16 46V31l8 9 8-9v15M40 46V31h10v6h-5"
        fill="none"
        stroke="#0f1d33"
        strokeWidth="4.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}
