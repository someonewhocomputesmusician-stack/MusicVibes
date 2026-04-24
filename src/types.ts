export interface User {
  id: string;
  displayName: string;
  email: string;
  photoUrl?: string;
  isArtist?: boolean;
  bio?: string;
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  artistName?: string;
  coverUrl: string;
  genre?: string;
  createdAt: any;
}

export interface Track {
  id: string;
  title: string;
  albumId: string;
  artistId: string;
  audioUrl: string;
  duration?: number;
  trackNumber: number;
  createdAt: any;
}

export interface Video {
  id: string;
  title: string;
  artistId: string;
  videoUrl: string;
  thumbUrl: string;
  createdAt: any;
}

export type PlaybackState = 'idle' | 'playing' | 'paused' | 'loading';
