import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { SCUser } from '@/lib/api/types';
import { compactNumber } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { SPRING_SOFT } from '@/lib/utils/easings';

export function ArtistCard({ user, className }: { user: SCUser; className?: string }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={SPRING_SOFT}
      className={cn(
        'group relative flex flex-col items-center rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/5 transition-colors hover:bg-white/[0.06] hover:ring-flame-500/30',
        className,
      )}
    >
      <Link to={`/user/${user.id}`} className="flex flex-col items-center text-center">
        <span className="relative h-24 w-24 overflow-hidden rounded-full ring-1 ring-white/10 transition-transform duration-700 group-hover:scale-105">
          {user.avatar_url ? (
            <img
              src={user.avatar_url.replace('-large', '-t300x300')}
              alt={user.username}
              className="h-full w-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="block h-full w-full bg-gradient-to-br from-flame-500 to-ink-800" />
          )}
        </span>
        <div className="mt-3 truncate text-[13px] font-semibold text-mist-50">{user.username}</div>
        <div className="text-[11px] text-mist-300">
          {compactNumber(user.followers_count ?? 0)} followers
        </div>
      </Link>
    </motion.div>
  );
}
