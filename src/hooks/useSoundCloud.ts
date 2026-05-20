import { useQuery, QueryKey } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth';
import type {
  SCComment,
  SCPaginated,
  SCPlaylist,
  SCSearchResult,
  SCStreamItem,
  SCTrack,
  SCUser,
} from '@/lib/api/types';

function useClient() {
  return useAuthStore((s) => s.client);
}

function key(parts: QueryKey, userId: number | null | undefined): QueryKey {
  return [...parts, userId ?? 'anon'];
}

export function useMe() {
  const client = useClient();
  return useQuery({
    queryKey: ['me'],
    queryFn: () => client!.me(),
    enabled: !!client,
  });
}

export function useStream() {
  const client = useClient();
  const userId = useAuthStore((s) => s.user?.id) ?? null;
  return useQuery({
    queryKey: key(['stream'], userId),
    queryFn: () => client!.stream(userId!),
    enabled: !!client && !!userId,
  });
}

export function useLikedTracks() {
  const client = useClient();
  const userId = useAuthStore((s) => s.user?.id) ?? null;
  return useQuery({
    queryKey: key(['likes', 'tracks'], userId),
    queryFn: async () => {
      const res = await client!.likedTracks(userId!, 100);
      return res.collection.map((c) => c.track);
    },
    enabled: !!client && !!userId,
  });
}

export function useMyPlaylists() {
  const client = useClient();
  const userId = useAuthStore((s) => s.user?.id) ?? null;
  return useQuery({
    queryKey: key(['playlists', 'mine'], userId),
    queryFn: async () => (await client!.playlists(userId!, 50)).collection,
    enabled: !!client && !!userId,
  });
}

export function useLikedPlaylists() {
  const client = useClient();
  const userId = useAuthStore((s) => s.user?.id) ?? null;
  return useQuery({
    queryKey: key(['playlists', 'liked'], userId),
    queryFn: async () => (await client!.likedPlaylists(userId!, 50)).collection,
    enabled: !!client && !!userId,
  });
}

export function useReposts() {
  const client = useClient();
  const userId = useAuthStore((s) => s.user?.id) ?? null;
  return useQuery({
    queryKey: key(['reposts'], userId),
    queryFn: () => client!.reposts(userId!, 30),
    enabled: !!client && !!userId,
  });
}

export function useHistory() {
  const client = useClient();
  return useQuery({
    queryKey: ['history'],
    queryFn: async () => (await client!.history(60)).collection.map((c) => c.track),
    enabled: !!client,
  });
}

export function useFollowings() {
  const client = useClient();
  const userId = useAuthStore((s) => s.user?.id) ?? null;
  return useQuery({
    queryKey: key(['followings'], userId),
    queryFn: async () => (await client!.followings(userId!, 80)).collection,
    enabled: !!client && !!userId,
  });
}

export function usePlaylist(id: number | string | null | undefined) {
  const client = useClient();
  return useQuery({
    queryKey: ['playlist', id],
    queryFn: () => client!.playlist(id!),
    enabled: !!client && !!id,
  });
}

export function useTrack(id: number | string | null | undefined) {
  const client = useClient();
  return useQuery({
    queryKey: ['track', id],
    queryFn: () => client!.track(id!),
    enabled: !!client && !!id,
  });
}

export function useTrackComments(id: number | string | null | undefined) {
  const client = useClient();
  return useQuery({
    queryKey: ['track', id, 'comments'],
    queryFn: async () => (await client!.trackComments(id!, 80)).collection,
    enabled: !!client && !!id,
  });
}

export function useTrackRelated(id: number | string | null | undefined) {
  const client = useClient();
  return useQuery({
    queryKey: ['track', id, 'related'],
    queryFn: async () => (await client!.trackRelated(id!, 12)).collection,
    enabled: !!client && !!id,
  });
}

export function useUser(id: number | string | null | undefined) {
  const client = useClient();
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => client!.user(id!),
    enabled: !!client && !!id,
  });
}

export function useUserTracks(id: number | string | null | undefined) {
  const client = useClient();
  return useQuery({
    queryKey: ['user', id, 'tracks'],
    queryFn: async () => (await client!.userTracks(id!, 30)).collection,
    enabled: !!client && !!id,
  });
}

export function useUserTopTracks(id: number | string | null | undefined) {
  const client = useClient();
  return useQuery({
    queryKey: ['user', id, 'top'],
    queryFn: async () => (await client!.userTopTracks(id!, 12)).collection,
    enabled: !!client && !!id,
  });
}

export function useUserPlaylists(id: number | string | null | undefined) {
  const client = useClient();
  return useQuery({
    queryKey: ['user', id, 'playlists'],
    queryFn: async () => (await client!.userPlaylists(id!, 30)).collection,
    enabled: !!client && !!id,
  });
}

export function useSearch(q: string) {
  const client = useClient();
  return useQuery({
    queryKey: ['search', q],
    queryFn: () => client!.search(q),
    enabled: !!client && q.trim().length >= 2,
  });
}

export type {
  SCComment,
  SCPaginated,
  SCPlaylist,
  SCSearchResult,
  SCStreamItem,
  SCTrack,
  SCUser,
};
