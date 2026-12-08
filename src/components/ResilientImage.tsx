import { useState } from 'react';
import { Package } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  containerClassName = '',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 p-6 text-center text-slate-500 dark:bg-slate-800 dark:text-slate-400 ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <Package className="h-8 w-8 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        <span className="mt-2 max-w-[22ch] text-xs font-medium text-slate-500 dark:text-slate-400">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
