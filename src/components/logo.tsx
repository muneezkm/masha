import * as React from 'react';
import { cn } from '@/lib/utils';

export function MashaLogo({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className={cn('text-primary', className)}
      {...props}
    >
      <circle cx="50" cy="50" r="48" fill="currentColor" />
      <g fill="hsl(var(--background))">
        {/* Roof */}
        <path d="M35 38 L50 30 L65 38 L65 45 L35 45 Z" />
        {/* Top Bar */}
        <path d="M30 48 H 70 V 54 H 30 Z" />
        {/* Volutes */}
        <path d="M30 54 C 25 54 25 62 32 62 L38 62 L38 54 Z" />
        <path d="M70 54 C 75 54 75 62 68 62 L 62 62 L 62 54 Z" />
        {/* Columns */}
        <rect x="40" y="56" width="6" height="20" />
        <rect x="54" y="56" width="6" height="20" />
        <rect x="47" y="56" width="6" height="20" />
      </g>
    </svg>
  );
}
