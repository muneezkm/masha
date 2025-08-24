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
          .masha-text {
            font-family: 'Belleza', sans-serif;
            font-size: 10px;
            fill: hsl(var(--background));
            font-weight: bold;
            text-anchor: middle;
            letter-spacing: 0.1em;
          }
        `}
      </style>

      <g transform="translate(0, 5) scale(0.9)">
        {/* Wings */}
        <path d="M25 50 Q40 30 50 40 Q60 30 75 50 L80 60 Q50 80 20 60Z" fill="currentColor" stroke="hsl(var(--background))" strokeWidth="1" />
        <path d="M25 50 C 20 40, 15 45, 15 55 C 15 75, 30 80, 40 70" fill="currentColor" stroke="hsl(var(--background))" strokeWidth="1" />
        <path d="M75 50 C 80 40, 85 45, 85 55 C 85 75, 70 80, 60 70" fill="currentColor" stroke="hsl(var(--background))" strokeWidth="1" />
        
        {/* Shield */}
        <path d="M40 45 C40 30, 60 30, 60 45 L60 65 C60 75, 50 85, 50 85 C50 85, 40 75, 40 65Z" fill="currentColor" stroke="hsl(var(--background))" strokeWidth="1.5" />
        
        {/* Crown */}
        <path d="M40 30 L60 30 L65 40 L50 35 L35 40 Z" fill="currentColor" stroke="hsl(var(--background))" strokeWidth="1" />
        <circle cx="37" cy="28" r="2" fill="hsl(var(--background))" />
        <circle cx="50" cy="26" r="2" fill="hsl(var(--background))" />
        <circle cx="63" cy="28" r="2" fill="hsl(var(--background))" />
        
        {/* Ribbon for text */}
        <path d="M30 75 Q50 95 70 75 L65 85 Q50 100 35 85Z" fill="currentColor" />
        
        <text x="50" y="86" className="masha-text">MASHA</text>
      </g>
    </svg>
  );
}
