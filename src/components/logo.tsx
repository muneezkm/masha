import * as React from 'react';
import { cn } from '@/lib/utils';

export function MashaLogo({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('text-primary', className)}
      {...props}
    >
      <path d="M14.5 9.5a4.3 4.3 0 0 1-2.9 4.1 4.3 4.3 0 0 1-5.2-1.2A4.3 4.3 0 0 1 5 8.3a4.3 4.3 0 0 1 .4-4.1 4.3 4.3 0 0 1 3.5-2.2 4.3 4.3 0 0 1 4.5 1.4" />
      <path d="M12.5 12.5a8.2 8.2 0 0 1-4.8 4.2 8.2 8.2 0 0 1-7.3-2.3 8.2 8.2 0 0 1-1.3-6.2 8.2 8.2 0 0 1 3.2-4.8" />
      <path d="M14.5 12.5a12.1 12.1 0 0 1-6.5 5.7 12.1 12.1 0 0 1-9.2-3.3 12.1 12.1 0 0 1-2.1-7.4 12.1 12.1 0 0 1 4.2-6.5" />
      <path d="M19.5 15.5a4.3 4.3 0 0 1-2.9 4.1 4.3 4.3 0 0 1-5.2-1.2 4.3 4.3 0 0 1-1.4-4.5 4.3 4.3 0 0 1 .4-4.1 4.3 4.3 0 0 1 3.5-2.2 4.3 4.3 0 0 1 4.5 1.4" />
    </svg>
  );
}
