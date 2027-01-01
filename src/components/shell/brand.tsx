/** The W of the logo, in the current text color. Traced from public/logo.jpg. */
export function LogoMark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 426 306" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M 9.8 4.7 L 3.1 5.1 7.1 9.1 C 12 14, 13.1 16.4, 35.1 68 C 75 162.1, 136.1 303.3, 136.5 302.8 C 136.7 302.6, 140.2 294.8, 144.5 285.3 L 152.2 268.1 145 250.3 C 141 240.5, 136.3 228.9, 134.4 224.5 C 106.6 157.5, 90.1 118.2, 77.3 88.5 C 68.8 68.7, 57.3 41.8, 51.7 28.8 L 41.6 5 34.9 5 C 31.3 5, 25.6 4.8, 22.4 4.6 C 19.2 4.4, 13.5 4.5, 9.8 4.7 M 155 4.7 C 155 4.9, 156.6 6.5, 158.5 8.2 C 160.5 9.9, 163.1 13.1, 164.5 15.4 C 166.5 18.9, 182.4 56.8, 199.7 99.5 C 202.2 105.5, 209.6 123.3, 216.2 139 C 222.8 154.7, 231.5 175.4, 235.5 185 C 239.5 194.6, 246.1 210.2, 250 219.5 C 253.9 228.9, 262.2 248.7, 268.4 263.5 C 274.7 278.4, 281.1 293.3, 282.6 296.8 L 285.5 303.1 292.5 287.4 C 296.4 278.8, 299.9 270.8, 300.4 269.6 C 301 267.9, 299.5 263.1, 294 249 C 281.8 217.7, 256.1 154.7, 227.1 85 C 225.6 81.4, 217.4 62, 208.9 41.8 L 193.5 5 179 4.8 C 171 4.7, 162.4 4.5, 159.8 4.5 C 157.1 4.4, 155 4.6, 155 4.7 M 380 5.4 C 380 5.6, 380.7 7.5, 381.6 9.6 C 385.6 19.1, 379.8 43.4, 358.1 108.5 C 354.8 118.3, 352.2 126.5, 352.4 126.7 C 352.7 127, 358.6 113.9, 373.5 80 C 393.4 34.9, 405 16.2, 417.9 7.8 L 422.4 5 401.2 5 C 389.5 5, 380 5.2, 380 5.4" />
    </svg>
  );
}

export function BrandMark() {
  return (
    <div className="w-10 h-10 rounded-2xl bg-brand text-white flex items-center justify-center shadow-sm shrink-0">
      <LogoMark className="w-[30px]" />
    </div>
  );
}

export function BrandName() {
  return (
    <div className="whitespace-nowrap">
      <p className="font-editorial text-base font-bold tracking-wide leading-tight text-espresso">
        W STUDIO WEDDING
      </p>
      <p className="text-[11px] font-medium text-goldDark">Manager Edition · 2027</p>
    </div>
  );
}
