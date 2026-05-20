import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'thin' | 'default' | 'strong';
  glow?: boolean;
  radius?: 'md' | 'lg' | 'xl' | '2xl' | '3xl';
}

const variantMap = {
  thin: 'glass-thin',
  default: 'glass',
  strong: 'glass-strong',
} as const;

const radiusMap = {
  md: 'rounded-xl',
  lg: 'rounded-2xl',
  xl: 'rounded-[22px]',
  '2xl': 'rounded-[28px]',
  '3xl': 'rounded-[34px]',
} as const;

export const GlassPanel = forwardRef<HTMLDivElement, GlassPanelProps>(function GlassPanel(
  { variant = 'default', glow = false, radius = 'lg', className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        variantMap[variant],
        radiusMap[radius],
        'relative overflow-hidden',
        glow && 'before:absolute before:inset-0 before:rounded-[inherit] before:pointer-events-none before:bg-radial-flare before:opacity-70',
        className,
      )}
      {...rest}
    >
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
});
