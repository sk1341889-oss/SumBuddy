import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-slate-200/70 to-slate-100 text-slate-600 ${className}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="h-14 w-14 text-slate-400/80 mb-3"
          fill="none"
        >
          <rect x="16" y="24" width="88" height="72" rx="4" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 74L44 48L68 70L84 56L104 74" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="42" cy="40" r="6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="px-6 text-center text-xs font-medium tracking-tight text-slate-500">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
