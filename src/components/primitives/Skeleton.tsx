import { cn } from '@/lib/utils/cn';

interface SkeletonProps {
  className?: string;
  radius?: 'sm' | 'md' | 'lg' | 'full';
}

const radiusMap = {
  sm: 'rounded-md',
  md: 'rounded-xl',
  lg: 'rounded-2xl',
  full: 'rounded-full',
};

export function Skeleton({ className, radius = 'md' }: SkeletonProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-white/[0.04]',
        radiusMap[radius],
        className,
      )}
    >
      <div
        className="absolute inset-0 animate-shimmer bg-[length:200%_100%] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
      />
    </div>
  );
}
