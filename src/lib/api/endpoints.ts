/**
 * Centralised endpoint definitions for the SoundCloud public + private API.
 *
 * The private v2 API is what the soundcloud.com web client uses. It accepts
 * `OAuth <token>` in the Authorization header and requires `client_id` as a
 * query string parameter. Token + client_id are injected by the API client.
 */

export const API_BASE = 'https://api-v2.soundcloud.com';
export const API_V1 = 'https://api.soundcloud.com';

export const ENDPOINTS = {
  me: '/me',
  meActivities: '/me/activities/tracks',
  meLikes: (userId: number) => `/users/${userId}/track_likes`,
  mePlaylistLikes: (userId: number) => `/users/${userId}/playlist_likes`,
  mePlaylists: (userId: number) => `/users/${userId}/playlists`,
  meReposts: (userId: number) => `/stream/users/${userId}/reposts`,
  meHistory: '/me/play-history/tracks',
  stream: (userId: number) => `/stream/users/${userId}`,
  user: (id: number | string) => `/users/${id}`,
  userTracks: (id: number | string) => `/users/${id}/tracks`,
  userToptracks: (id: number | string) => `/users/${id}/toptracks`,
  userPlaylists: (id: number | string) => `/users/${id}/playlists_without_albums`,
  userAlbums: (id: number | string) => `/users/${id}/albums`,
  userReposts: (id: number | string) => `/stream/users/${id}/reposts`,
  userFollowings: (id: number | string) => `/users/${id}/followings`,
  userFollowers: (id: number | string) => `/users/${id}/followers`,
  track: (id: number | string) => `/tracks/${id}`,
  trackComments: (id: number | string) => `/tracks/${id}/comments`,
  trackRelated: (id: number | string) => `/tracks/${id}/related`,
  playlist: (id: number | string) => `/playlists/${id}`,
  search: '/search',
  searchTracks: '/search/tracks',
  searchPlaylists: '/search/playlists',
  searchUsers: '/search/users',
  recommendedTracks: '/mixed-selections',
  resolve: '/resolve',
} as const;
