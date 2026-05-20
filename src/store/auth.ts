import { create } from 'zustand';
import { getPersisted, removePersisted, setPersisted } from '@/lib/cache/persistedStore';
import { clearClient, initClient, SoundCloudClient } from '@/lib/api/soundcloud';
import type { SCUser } from '@/lib/api/types';

type AuthState = {
  token: string | null;
  clientId: string | null;
  user: SCUser | null;
  status: 'idle' | 'authenticating' | 'authenticated' | 'error';
  error: string | null;
  client: SoundCloudClient | null;
  login: (token: string, clientId?: string | null) => Promise<void>;
  logout: () => void;
  setUser: (user: SCUser) => void;
};

const persisted = getPersisted<{ token: string | null; clientId: string | null }>('auth', {
  token: null,
  clientId: null,
});

export const useAuthStore = create<AuthState>((set, get) => ({
  token: persisted.token,
  clientId: persisted.clientId,
  user: null,
  status: 'idle',
  error: null,
  client: persisted.token ? initClient(persisted.token, persisted.clientId) : null,

  async login(token, clientId) {
    set({ status: 'authenticating', error: null });
    try {
      const client = initClient(token, clientId ?? null);
      const user = await client.me();
      setPersisted('auth', {
        token,
        clientId: (await client.getClientId().catch(() => null)) ?? null,
      });
      set({
        token,
        clientId: get().clientId,
        client,
        user,
        status: 'authenticated',
        error: null,
      });
    } catch (e) {
      clearClient();
      set({
        status: 'error',
        error: (e as Error).message,
        client: null,
        user: null,
        token: null,
      });
      throw e;
    }
  },

  logout() {
    clearClient();
    removePersisted('auth');
    set({
      token: null,
      clientId: null,
      user: null,
      status: 'idle',
      error: null,
      client: null,
    });
  },

  setUser(user) {
    set({ user, status: 'authenticated' });
  },
}));
