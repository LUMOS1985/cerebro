import React from 'react';

interface HelpTooltipProps {
  text: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export function HelpTooltip({
  text,
  children,
  position = 'top',
  className = '',
}: HelpTooltipProps) {
  const posClasses: Record<NonNullable<HelpTooltipProps['position']>, string> = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <span className={`relative inline-flex group/tip ${className}`}>
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-50 ${posClasses[position]} w-max max-w-[260px] rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-normal leading-relaxed text-[#F8FAFC] shadow-lg opacity-0 translate-y-0.5 transition-all duration-150 group-hover/tip:opacity-100 group-hover/tip:translate-y-0 group-focus-within/tip:opacity-100 group-focus-within/tip:translate-y-0`}
      >
        {text}
      </span>
    </span>
  );
}
