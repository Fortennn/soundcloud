import { API_BASE, ENDPOINTS } from './endpoints';
import type {
  SCComment,
  SCPaginated,
  SCPlaylist,
  SCSearchResult,
  SCStreamItem,
  SCTrack,
  SCUser,
  SCWaveform,
} from './types';

/**
 * SoundCloudClient
 * ----------------
 * A typed wrapper over SoundCloud's private v2 API.
 *
 * Authentication:
 *   - The user pastes their personal OAuth token (the same value the
 *     soundcloud.com web client uses for the `Authorization: OAuth ...`
 *     header). The token is persisted via the AuthStore (electron-store
 *     in desktop, localStorage in web).
 *   - We auto-discover the matching `client_id` from soundcloud.com on the
 *     first request that needs it and cache it for the lifetime of the
 *     client instance.
 */

export interface ClientOptions {
  token: string;
  /** Optional pre-known client_id to skip discovery. */
  clientId?: string | null;
  fetchImpl?: typeof fetch;
}

export class SoundCloudError extends Error {
  status: number;
  url: string;
  body: string;
  constructor(status: number, url: string, body: string, message?: string) {
    super(message || `SoundCloud ${status} ${url}`);
    this.status = status;
    this.url = url;
    this.body = body;
  }
}

export class SoundCloudClient {
  private token: string;
  private clientId: string | null;
  private fetchImpl: typeof fetch;
  private clientIdPromise: Promise<string> | null = null;

  constructor(opts: ClientOptions) {
    this.token = opts.token.trim().replace(/^OAuth\s+/i, '');
    this.clientId = opts.clientId ?? null;
    this.fetchImpl = opts.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  setToken(token: string) {
    this.token = token.trim().replace(/^OAuth\s+/i, '');
  }

  setClientId(clientId: string | null) {
    this.clientId = clientId;
  }

  async getClientId(): Promise<string> {
    if (this.clientId) return this.clientId;
    if (this.clientIdPromise) return this.clientIdPromise;
    this.clientIdPromise = this.discoverClientId();
    try {
      this.clientId = await this.clientIdPromise;
      return this.clientId;
    } finally {
      this.clientIdPromise = null;
    }
  }

  /**
   * Scrape a client_id from soundcloud.com's web bundle.
   *
   * The SoundCloud web app loads a chunk of JS that declares
   *   ,client_id:"XXXX"
   * We pull the homepage, find any `https://a-v2.sndcdn.com/.../app-*.js`
   * script, and regex out the first `client_id` literal.
   */
  private async discoverClientId(): Promise<string> {
    const homepage = await this.fetchImpl('https://soundcloud.com/', {
      headers: { 'User-Agent': 'Mozilla/5.0 Soundwave/0.1' },
    });
    if (!homepage.ok) throw new SoundCloudError(homepage.status, 'soundcloud.com/', '', 'Failed to load homepage');
    const html = await homepage.text();
    const scriptUrls = Array.from(html.matchAll(/<script[^>]+src="(https:\/\/a-v2\.sndcdn\.com\/[^"]+\.js)"/g)).map(
      (m) => m[1],
    );
    for (const url of scriptUrls.reverse()) {
      try {
        const res = await this.fetchImpl(url);
        if (!res.ok) continue;
        const text = await res.text();
        const match = text.match(/[",]client_id\s*[:=]\s*"([a-zA-Z0-9_-]{20,})"/);
        if (match) return match[1];
      } catch {
        // try the next script
      }
    }
    throw new SoundCloudError(0, 'client_id', '', 'Could not auto-discover SoundCloud client_id.');
  }

  private buildUrl(path: string, query: Record<string, string | number | undefined | null>, clientId: string) {
    const url = new URL(path.startsWith('http') ? path : `${API_BASE}${path}`);
    url.searchParams.set('client_id', clientId);
    for (const [k, v] of Object.entries(query)) {
      if (v == null) continue;
      url.searchParams.set(k, String(v));
    }
    if (!url.searchParams.has('app_locale')) url.searchParams.set('app_locale', 'en');
    return url.toString();
  }

  /** Low-level request. */
  async request<T>(
    path: string,
    query: Record<string, string | number | undefined | null> = {},
    init: RequestInit = {},
  ): Promise<T> {
    const clientId = await this.getClientId();
    const url = this.buildUrl(path, query, clientId);
    const res = await this.fetchImpl(url, {
      ...init,
      headers: {
        Accept: 'application/json',
        Authorization: `OAuth ${this.token}`,
        ...(init.headers || {}),
      },
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new SoundCloudError(res.status, url, body);
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  /** Follow pagination by chasing `next_href` up to `pages` times. */
  async paginate<T>(
    path: string,
    query: Record<string, string | number | undefined | null> = {},
    pages = 4,
    limitPerPage = 40,
  ): Promise<T[]> {
    const collected: T[] = [];
    let next: string | null = null;
    let p = 0;
    while (p < pages) {
      const res: SCPaginated<T> = next
        ? await this.request<SCPaginated<T>>(next)
        : await this.request<SCPaginated<T>>(path, { ...query, limit: limitPerPage });
      collected.push(...res.collection);
      if (!res.next_href) break;
      next = res.next_href;
      p++;
    }
    return collected;
  }

  // ---------- HIGH-LEVEL ENDPOINTS ----------

  me(): Promise<SCUser> {
    return this.request<SCUser>(ENDPOINTS.me);
  }

  stream(userId: number): Promise<SCPaginated<SCStreamItem>> {
    return this.request<SCPaginated<SCStreamItem>>(ENDPOINTS.stream(userId), { limit: 30 });
  }

  likedTracks(userId: number, limit = 50): Promise<SCPaginated<{ created_at: string; track: SCTrack }>> {
    return this.request(ENDPOINTS.meLikes(userId), { limit });
  }

  playlists(userId: number, limit = 50): Promise<SCPaginated<SCPlaylist>> {
    return this.request(ENDPOINTS.mePlaylists(userId), { limit, 'representation': 'mini' });
  }

  likedPlaylists(userId: number, limit = 50): Promise<SCPaginated<SCPlaylist>> {
    return this.request(ENDPOINTS.mePlaylistLikes(userId), { limit });
  }

  reposts(userId: number, limit = 30): Promise<SCPaginated<SCStreamItem>> {
    return this.request(ENDPOINTS.meReposts(userId), { limit });
  }

  history(limit = 50): Promise<SCPaginated<{ played_at: number; track: SCTrack }>> {
    return this.request(ENDPOINTS.meHistory, { limit });
  }

  recommended(): Promise<SCPaginated<unknown>> {
    return this.request(ENDPOINTS.recommendedTracks);
  }

  followings(userId: number, limit = 50): Promise<SCPaginated<SCUser>> {
    return this.request(ENDPOINTS.userFollowings(userId), { limit });
  }

  user(id: number | string): Promise<SCUser> {
    return this.request<SCUser>(ENDPOINTS.user(id));
  }

  userTracks(id: number | string, limit = 30): Promise<SCPaginated<SCTrack>> {
    return this.request(ENDPOINTS.userTracks(id), { limit });
  }

  userTopTracks(id: number | string, limit = 12): Promise<SCPaginated<SCTrack>> {
    return this.request(ENDPOINTS.userToptracks(id), { limit });
  }

  userPlaylists(id: number | string, limit = 30): Promise<SCPaginated<SCPlaylist>> {
    return this.request(ENDPOINTS.userPlaylists(id), { limit });
  }

  track(id: number | string): Promise<SCTrack> {
    return this.request<SCTrack>(ENDPOINTS.track(id));
  }

  trackComments(id: number | string, limit = 50): Promise<SCPaginated<SCComment>> {
    return this.request(ENDPOINTS.trackComments(id), { limit, threaded: 1 });
  }

  trackRelated(id: number | string, limit = 12): Promise<SCPaginated<SCTrack>> {
    return this.request(ENDPOINTS.trackRelated(id), { limit });
  }

  playlist(id: number | string): Promise<SCPlaylist> {
    return this.request<SCPlaylist>(ENDPOINTS.playlist(id), { representation: 'full' });
  }

  search(q: string, limit = 24): Promise<SCSearchResult> {
    return this.request<SCSearchResult>(ENDPOINTS.search, { q, limit });
  }

  searchTracks(q: string, limit = 24): Promise<SCSearchResult> {
    return this.request<SCSearchResult>(ENDPOINTS.searchTracks, { q, limit });
  }

  resolve(url: string): Promise<SCTrack | SCPlaylist | SCUser> {
    return this.request(ENDPOINTS.resolve, { url });
  }

  /** Fetch a SoundCloud waveform JSON (already public, no auth required). */
  async waveform(url: string): Promise<SCWaveform> {
    if (!url) throw new SoundCloudError(0, 'waveform', '', 'No waveform_url provided');
    // SoundCloud serves waveform JSON at https://wave.sndcdn.com/... — sometimes URLs are .png; swap to .json
    const jsonUrl = url.replace(/\.png(\?.*)?$/, '.json$1');
    const res = await this.fetchImpl(jsonUrl);
    if (!res.ok) throw new SoundCloudError(res.status, jsonUrl, '', 'Failed to fetch waveform');
    return (await res.json()) as SCWaveform;
  }

  /**
   * Resolve a playable streaming URL from a track's progressive transcoding.
   * SoundCloud returns a JSON `{ url }` after appending the track auth token.
   */
  async resolveStreamUrl(track: SCTrack): Promise<string | null> {
    const transcodings = track.media?.transcodings ?? [];
    const progressive =
      transcodings.find((t) => t.format?.protocol === 'progressive') ?? transcodings[0];
    if (!progressive) return null;
    const clientId = await this.getClientId();
    const separator = progressive.url.includes('?') ? '&' : '?';
    const url = `${progressive.url}${separator}client_id=${encodeURIComponent(clientId)}`;
    const res = await this.fetchImpl(url, {
      headers: { Authorization: `OAuth ${this.token}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { url?: string };
    return data.url ?? null;
  }
}

let activeClient: SoundCloudClient | null = null;

export function getClient(): SoundCloudClient | null {
  return activeClient;
}

export function initClient(token: string, clientId?: string | null): SoundCloudClient {
  activeClient = new SoundCloudClient({ token, clientId: clientId ?? null });
  return activeClient;
}

export function clearClient() {
  activeClient = null;
}
