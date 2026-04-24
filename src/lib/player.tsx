import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { Track, Album, PlaybackState } from '../types';

interface PlayerContextType {
  currentTrack: Track | null;
  currentAlbum: Album | null;
  playbackState: PlaybackState;
  progress: number;
  playTrack: (track: Track, album: Album) => void;
  togglePlayback: () => void;
  seek: (to: number) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [currentAlbum, setCurrentAlbum] = useState<Album | null>(null);
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio();
    
    const audio = audioRef.current;
    
    audio.ontimeupdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    audio.onended = () => {
      setPlaybackState('idle');
      setProgress(0);
    };

    audio.onplay = () => setPlaybackState('playing');
    audio.onpause = () => setPlaybackState('paused');
    audio.onwaiting = () => setPlaybackState('loading');
    audio.onplaying = () => setPlaybackState('playing');

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []);

  const playTrack = (track: Track, album: Album) => {
    if (!audioRef.current) return;
    
    if (currentTrack?.id === track.id) {
      togglePlayback();
      return;
    }

    setCurrentTrack(track);
    setCurrentAlbum(album);
    audioRef.current.src = track.audioUrl;
    audioRef.current.play().catch(console.error);
  };

  const togglePlayback = () => {
    if (!audioRef.current || !currentTrack) return;
    
    if (audioRef.current.paused) {
      audioRef.current.play().catch(console.error);
    } else {
      audioRef.current.pause();
    }
  };

  const seek = (to: number) => {
    if (!audioRef.current || !audioRef.current.duration) return;
    audioRef.current.currentTime = (to / 100) * audioRef.current.duration;
  };

  return (
    <PlayerContext.Provider value={{
      currentTrack,
      currentAlbum,
      playbackState,
      progress,
      playTrack,
      togglePlayback,
      seek
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
