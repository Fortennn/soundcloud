import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, KeyRound, ExternalLink, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { NeonButton } from '@/components/primitives/NeonButton';
import { ShaderCanvas } from '@/components/fx/ShaderCanvas';
import { desktop } from '@/lib/desktop/bridge';

const HELP_URL =
  'https://gist.github.com/superhiyo/8f88f55fef0d9c30a73c0a8b1f3a2c3e';

export function TokenGate({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token);
  const status = useAuthStore((s) => s.status);
  const error = useAuthStore((s) => s.error);
  const login = useAuthStore((s) => s.login);

  const [input, setInput] = useState('');
  const [showHelp, setShowHelp] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    try {
      await login(input.trim());
    } catch {
      // surfaced via store error
    }
  };

  if (token) return <>{children}</>;

  return (
    <div className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-ink-950">
      <ShaderCanvas className="absolute inset-0 h-full w-full opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/40 via-ink-950/40 to-ink-950" />
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-[440px] max-w-full"
      >
        <div className="glass-strong rounded-[28px] p-8 ring-1 ring-white/10">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-flame-400">
            <Sparkles size={12} />
            <span>Soundwave · Premium Desktop</span>
          </div>
          <h1 className="mt-4 text-balance text-3xl font-semibold leading-tight text-mist-50">
            Authenticate with your <span className="neon-text text-flame-400">SoundCloud OAuth</span> token.
          </h1>
          <p className="mt-2 text-[13px] text-mist-300">
            Paste your personal OAuth token once. We keep it locally, never sync it elsewhere, and use it
            only to call SoundCloud&apos;s APIs on your behalf.
          </p>

          <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
            <label className="flex items-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2 ring-1 ring-white/10 focus-within:ring-flame-500/50">
              <KeyRound size={14} className="text-mist-300" />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="OAuth 2-XXXXXX-XXXXX-…"
                className="w-full bg-transparent text-[13px] text-mist-50 placeholder:text-mist-400 focus:outline-none"
                spellCheck={false}
                autoFocus
              />
            </label>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="rounded-lg bg-red-500/10 px-3 py-2 text-[12px] text-red-300 ring-1 ring-red-500/30"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-2">
              <NeonButton type="submit" variant="primary" size="lg" disabled={status === 'authenticating'}>
                {status === 'authenticating' ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Authenticating…
                  </>
                ) : (
                  'Enter Soundwave'
                )}
              </NeonButton>
              <NeonButton
                type="button"
                variant="ghost"
                size="lg"
                onClick={() => setShowHelp((v) => !v)}
              >
                How do I get this?
              </NeonButton>
            </div>
          </form>

          <AnimatePresence>
            {showHelp && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35 }}
                className="mt-5 overflow-hidden text-[12px] leading-relaxed text-mist-200"
              >
                <ol className="ml-4 list-decimal space-y-1 text-mist-300">
                  <li>Log in to https://soundcloud.com in any browser.</li>
                  <li>Open DevTools → Application → Cookies → soundcloud.com.</li>
                  <li>
                    Copy the value of the <code className="rounded bg-white/5 px-1 text-mist-100">oauth_token</code> cookie.
                  </li>
                  <li>Paste it above and press Enter.</li>
                </ol>
                <button
                  type="button"
                  onClick={() => desktop.shell.openExternal(HELP_URL)}
                  className="mt-3 inline-flex items-center gap-1 text-flame-400 hover:underline"
                >
                  Full walkthrough <ExternalLink size={12} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-5 text-[11px] text-mist-400">
            <Feature title="Encrypted" body="Token stays on this device." />
            <Feature title="Read-only" body="No destructive writes." />
            <Feature title="Switchable" body="Sign out anytime." />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl bg-white/[0.03] px-3 py-2 ring-1 ring-white/5">
      <div className="text-[11px] uppercase tracking-[0.18em] text-flame-400">{title}</div>
      <div className="mt-1 text-mist-300">{body}</div>
    </div>
  );
}
