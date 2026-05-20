import { cn } from '@/lib/utils/cn';

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-block h-4 w-4 rounded-full border-2 border-white/15 border-t-flame-500 animate-spin',
        className,
      )}
      role="status"
      aria-label="Loading"
    />
  );
}
