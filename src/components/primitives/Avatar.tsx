import { cn } from '@/lib/utils/cn';

interface AvatarProps {
  src?: string | null;
  alt?: string;
  size?: number;
  className?: string;
  ring?: boolean;
}

export function Avatar({ src, alt, size = 36, className, ring }: AvatarProps) {
  const upgraded = src ? src.replace('-large', '-t300x300').replace('-tiny', '-t300x300') : undefined;
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/[0.05]',
        ring && 'ring-2 ring-flame-500/50 ring-offset-2 ring-offset-ink-900',
        className,
      )}
      style={{ width: size, height: size }}
    >
      {upgraded ? (
        <img
          src={upgraded}
          alt={alt ?? ''}
          loading="lazy"
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span className="text-mist-200 text-xs">{alt?.[0] ?? '·'}</span>
      )}
    </span>
  );
}
