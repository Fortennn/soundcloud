import { ButtonHTMLAttributes, forwardRef } from 'react';
import { motion, MotionProps } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { SPRING_SNAP } from '@/lib/utils/easings';
import { useMouseGlow } from '@/hooks/useMouseGlow';

type Variant = 'primary' | 'ghost' | 'outline' | 'subtle';
type Size = 'sm' | 'md' | 'lg' | 'icon' | 'iconLg';

interface NeonButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'> {
  variant?: Variant;
  size?: Size;
  motionProps?: MotionProps;
  children?: React.ReactNode;
}

const baseCls =
  'relative inline-flex items-center justify-center gap-2 font-medium tracking-tight transition-colors duration-200 ease-snappy outline-none focus-visible:ring-2 focus-visible:ring-flame-500/60 disabled:opacity-40 disabled:pointer-events-none select-none overflow-hidden';

const variantCls: Record<Variant, string> = {
  primary:
    'text-white bg-gradient-to-br from-flame-500 to-flame-600 shadow-[0_8px_30px_-12px_rgba(255,106,0,0.7)] hover:shadow-[0_8px_60px_-10px_rgba(255,106,0,0.9)] hover:brightness-110',
  ghost:
    'text-mist-100 hover:text-mist-50 bg-transparent hover:bg-white/5',
  outline:
    'text-mist-100 bg-white/[0.02] border border-white/10 hover:bg-white/[0.06] hover:border-white/20',
  subtle:
    'text-mist-100 bg-white/[0.04] hover:bg-white/[0.08]',
};

const sizeCls: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg',
  md: 'h-10 px-4 text-sm rounded-xl',
  lg: 'h-12 px-5 text-base rounded-2xl',
  icon: 'h-9 w-9 rounded-full text-sm',
  iconLg: 'h-12 w-12 rounded-full text-base',
};

export const NeonButton = forwardRef<HTMLButtonElement, NeonButtonProps>(function NeonButton(
  { variant = 'subtle', size = 'md', className, children, motionProps, ...rest },
  ref,
) {
  const glowRef = useMouseGlow<HTMLDivElement>();
  return (
    <motion.button
      ref={ref}
      whileTap={{ scale: 0.96 }}
      transition={SPRING_SNAP}
      className={cn(baseCls, variantCls[variant], sizeCls[size], className)}
      {...motionProps}
      {...(rest as any)}
    >
      <span
        ref={glowRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-snappy hover:opacity-100"
        style={{
          background:
            'radial-gradient(120px 80px at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.18), transparent 60%)',
        }}
      />
      <span className="relative z-[1] flex items-center justify-center gap-2">{children}</span>
    </motion.button>
  );
});
