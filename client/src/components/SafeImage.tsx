import { useState } from 'react';
import { Pill, FileImage } from 'lucide-react';

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackVariant?: 'medicine' | 'prescription';
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  fallbackVariant = 'medicine',
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const Icon = fallbackVariant === 'prescription' ? FileImage : Pill;
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-teal-50 via-slate-50 to-cyan-50 text-teal-700/70 select-none ${className}`}
        aria-label={alt}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 shadow-sm ring-1 ring-teal-100">
          <Icon className="h-6 w-6" />
        </div>
        {fallbackLabel && (
          <span className="mt-2 max-w-[85%] truncate text-[11px] font-medium text-slate-500">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
