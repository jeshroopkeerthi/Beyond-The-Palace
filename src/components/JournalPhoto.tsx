import { ImageOff } from 'lucide-react';
import { useState } from 'react';

export function JournalPhoto({
  src,
  alt,
  placeholderLabel,
  fileHint,
  className = '',
  imgClassName = '',
  sepia = true,
}: {
  src: string;
  alt: string;
  placeholderLabel: string;
  fileHint: string;
  className?: string;
  imgClassName?: string;
  sepia?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`vintage-photo relative overflow-hidden border border-[#B8893B]/45 bg-[#E6D7BC] shadow-paper ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${sepia ? 'sepia-[0.28] contrast-[1.03]' : ''} ${imgClassName}`}
        />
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
