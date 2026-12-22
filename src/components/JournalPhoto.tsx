import { ImageOff, MapPin } from 'lucide-react';
import { useState } from 'react';

export function JournalPhoto({
  src,
  alt,
  placeholderLabel,
  fileHint,
  locationLabel,
  className = '',
  imgClassName = '',
  sepia = true,
}: {
  src: string;
  alt: string;
  placeholderLabel: string;
  fileHint: string;
  locationLabel?: string;
  className?: string;
  imgClassName?: string;
  sepia?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`vintage-photo group relative overflow-hidden border border-[#B8893B]/45 bg-[#E6D7BC] shadow-paper ${className}`}
    >
      {!failed ? (
        <>
          {!loaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#EFE3CC] via-[#E4D3B5] to-[#D4BE98]"
            />
          )}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover transition-all duration-700 ${
              loaded ? 'scale-100 opacity-100 blur-0' : 'scale-[1.03] opacity-0 blur-sm'
            } ${sepia ? 'sepia-[0.28] contrast-[1.03]' : ''} ${imgClassName}`}
          />
          {locationLabel && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-[#2A1A10]/90 via-[#2A1A10]/55 to-transparent px-3 pb-2.5 pt-8 text-[11px] font-semibold text-[#F4EBD9] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <MapPin className="size-3.5 shrink-0 text-[#D4A859]" />
              <span className="truncate">{locationLabel}</span>
            </div>
          )}
        </>
      ) : (
        <div className="flex h-full min-h-[160px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#EFE3CC] via-[#E4D3B5] to-[#D4BE98] p-5 text-center text-[#3B2416]">
          <ImageOff className="size-6 text-[#9E2B25]/70" aria-hidden="true" />
          <p className="mt-2 font-display text-sm font-semibold">{placeholderLabel}</p>
          <p className="mt-1 font-mono text-[10px] text-[#5C4332]">Add: {fileHint}</p>
        </div>
      )}
    </div>
  );
}
