/**
 * Shared SoundCloud API types.
 *
 * SoundCloud's public+private surface is large and inconsistent. We type the
 * subset we consume and treat unknown fields as optional.
 */

export interface SCImageURLs {
  artwork_url?: string | null;
  avatar_url?: string | null;
}

export interface SCUser extends SCImageURLs {
  id: number;
  urn?: string;
  username: string;
  permalink_url?: string;
  full_name?: string | null;
  description?: string | null;
  city?: string | null;
  country?: string | null;
  followers_count?: number;
  followings_count?: number;
  track_count?: number;
  playlist_count?: number;
  verified?: boolean;
  station_urn?: string;
}

export interface SCTranscoding {
  url: string;
  preset?: string;
  duration?: number;
  format?: { protocol: 'hls' | 'progressive'; mime_type?: string };
  quality?: 'sq' | 'hq';
}

export interface SCMedia {
  transcodings: SCTranscoding[];
}

export interface SCTrack extends SCImageURLs {
  id: number;
  urn?: string;
  kind: 'track';
  title: string;
  permalink_url?: string;
  duration: number; // ms
  full_duration?: number;
  genre?: string | null;
  description?: string | null;
  tag_list?: string;
  bpm?: number | null;
  release_date?: string | null;
  display_date?: string | null;
  created_at?: string;
  likes_count?: number;
  reposts_count?: number;
  playback_count?: number;
  comment_count?: number;
  download_count?: number;
  streamable?: boolean;
  state?: string;
  policy?: string;
  monetization_model?: string;
  user: SCUser;
  media?: SCMedia;
  waveform_url?: string;
  station_urn?: string;
  station_permalink?: string;
}

export interface SCPlaylist extends SCImageURLs {
  id: number;
  urn?: string;
  kind: 'playlist' | 'system-playlist';
  title: string;
  permalink_url?: string;
  description?: string | null;
  duration?: number;
  track_count?: number;
  likes_count?: number;
  reposts_count?: number;
  is_album?: boolean;
  set_type?: string;
  release_date?: string | null;
  user: SCUser;
  tracks?: Array<Partial<SCTrack> & { id: number }>;
}

export type SCStreamItem =
  | { type: 'track' | 'track-repost'; track: SCTrack; user?: SCUser; created_at?: string }
  | { type: 'playlist' | 'playlist-repost'; playlist: SCPlaylist; user?: SCUser; created_at?: string };

export interface SCPaginated<T> {
  collection: T[];
  next_href?: string | null;
  query_urn?: string;
}

export interface SCComment {
  id: number;
  body: string;
  created_at: string;
  timestamp?: number;
  user?: SCUser;
  track_id?: number;
}

export interface SCSearchResult {
  collection: Array<SCTrack | SCPlaylist | SCUser>;
  total_results?: number;
  next_href?: string | null;
}

export interface SCWaveform {
  width: number;
  height: number;
  samples: number[];
}
