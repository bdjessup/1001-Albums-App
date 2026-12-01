/** The app icon at a small size, with the name beside it. */
export function Brand({ size = 30 }: { size?: number }) {
  return (
    <span className="oc-brand">
      <img src="/icon-96.webp" alt="" width={size} height={size} />
      <span>1001 Companion</span>
    </span>
  );
}

/**
 * The record from the app icon (assets/liner.icon/Assets/record.svg), drawn
 * inline so it can turn slowly behind the hero. CSS stops it for reduced motion.
 */
export function Record({ className = "" }: { className?: string }) {
  return (
    <svg className={`oc-record ${className}`} viewBox="0 0 1024 1024" aria-hidden="true" focusable="false">
      <circle cx="512" cy="512" r="500" className="oc-record__disc" />
      {[470, 430, 390, 350, 310, 270].map((r) => (
        <circle key={r} cx="512" cy="512" r={r} className="oc-record__groove" />
      ))}
      <path className="oc-record__sheen" d="M512 12 A500 500 0 0 1 866 158 L512 512 Z" />
      <path className="oc-record__sheen" d="M512 1012 A500 500 0 0 1 158 866 L512 512 Z" />
      <circle cx="512" cy="512" r="180" className="oc-record__label" />
      <circle cx="512" cy="512" r="150" className="oc-record__label-ring" />
      <circle cx="512" cy="512" r="22" className="oc-record__hole" />
    </svg>
  );
}
