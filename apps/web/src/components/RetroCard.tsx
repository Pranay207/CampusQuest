import type { HTMLAttributes } from 'react';

export interface RetroCardProps extends HTMLAttributes<HTMLElement> {
  as?: 'article' | 'section' | 'div';
  variant?: 'neutral' | 'primary' | 'success' | 'warning' | 'error';
}

/** A themed NES frame; children own their headings and accessible labels. */
export default function RetroCard({
  as: Element = 'article',
  variant = 'neutral',
  className = '',
  children,
  ...props
}: RetroCardProps) {
  return (
    <Element {...props} className={`nes-container retro-card retro-card--${variant} ${className}`}>
      {children}
    </Element>
  );
}
