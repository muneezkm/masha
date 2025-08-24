import * as React from 'react';
import { cn } from '@/lib/utils';

export function MashaLogo({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 40"
      className={cn('text-primary', className)}
      {...props}
    >
      <text
        x="25%"
        y="50%"
        dy=".35em"
        textAnchor="middle"
        fontSize="36"
        fontFamily="Arial, sans-serif"
        fill="currentColor"
      >
        ماشا
      </text>
      <text
        x="70%"
        y="50%"
        dy=".35em"
        textAnchor="middle"
        fontSize="24"
        fontFamily="Belleza, sans-serif"
        fill="currentColor"
      >
        Masha
      </text>
    </svg>
  );
}
