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
      <defs>
        <path id="circlePath" d="M 10,50 A 40,40 0 1,1 90,50" fill="none" />
      </defs>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Belleza&display=swap');
          .logo-text-top { font-family: 'Belleza', sans-serif; font-size: 16px; fill: currentColor; }
          .logo-text-bottom { font-family: 'Belleza', sans-serif; font-size: 8px; fill: currentColor; }
        `}
      </style>
      
      <circle cx="50" cy="50" r="30" fill="currentColor" />
      
      <g transform="translate(0, 2)" stroke="hsl(var(--background))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M 42 38 L 50 33 L 58 38" />
        <path d="M 44 40 C 44 38, 42 38, 42 40" />
        <path d="M 58 40 C 58 38, 60 38, 58 40" />
        <path d="M 44 40 L 44 58" />
        <path d="M 50 40 L 50 58" />
        <path d="M 56 40 L 56 58" />
        <path d="M 40 60 L 60 60" />
      </g>
      
      <text className="logo-text-top" x="50" y="22" textAnchor="middle">MASHA</text>
      
      <text className="logo-text-bottom">
        <textPath href="#circlePath" startOffset="50%" textAnchor="middle">
          EIGHT MINDS • ONE VISION
        </textPath>
      </text>
    </svg>
  );
}
