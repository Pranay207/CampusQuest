import type { ComponentProps } from 'react';

export type RetroButtonProps = ComponentProps<'button'> & {
  variant?: 'neutral' | 'primary' | 'success' | 'warning' | 'error';
};

/** Retains native button props, including disabled, form type, ref, and ARIA. */
export default function RetroButton({
  variant = 'primary',
  type = 'button',
  className = '',
  children,
  ...props
}: RetroButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`nes-btn retro-button retro-button--${variant} ${className}`}
    >
      {children}
    </button>
  );
}
