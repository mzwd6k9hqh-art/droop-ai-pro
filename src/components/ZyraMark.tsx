import React from 'react';
import { cn } from '@/lib/utils';
import whiteLogo from '@/assets/zyra-logo-white.png.asset.json';

interface ZyraMarkProps {
  className?: string;
  /** Renders the white mark on a solid purple rounded square */
  tile?: boolean;
}

/** ZYRA logo: white mark on a solid #7C3AED square, visible in light and dark mode. */
export function ZyraMark({ className, tile = true }: ZyraMarkProps) {
  void tile;
  return (
    <div
      className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-[22%] shadow-sm', className)}
      style={{ backgroundColor: '#7C3AED' }}
    >
      <img src={whiteLogo.url} alt="ZYRA logo" className="h-[60%] w-[60%] object-contain" loading="eager" />
    </div>
  );
}
