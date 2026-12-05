import React from 'react';
import { cn } from '@/lib/utils';
import logo from '@/assets/zyra-logo.png';

interface ZyraMarkProps {
  className?: string;
  /** Renders the mark on a soft branded tile */
  tile?: boolean;
}

export function ZyraMark({ className, tile = false }: ZyraMarkProps) {
  const img = (
    <img
      src={logo}
      alt="ZYRA logo"
      className={cn('h-full w-full object-contain dark:brightness-125 dark:saturate-[1.1]', !tile && className)}
      loading="eager"
    />
  );

  if (!tile) return img;

  return (
    <div className={cn('flex items-center justify-center overflow-hidden rounded-xl bg-primary/10 p-[18%] ring-1 ring-primary/15 dark:bg-primary/15 dark:ring-primary/25', className)}>
      {img}
    </div>
  );
}
