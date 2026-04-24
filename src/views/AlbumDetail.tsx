import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Album, Track } from '../types';
import { Play, Clock, ChevronLeft, MoreHorizontal, Pause, Share2, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { usePlayer } from '../lib/player';

export default function AlbumDetail() {
  const { id } = useParams();
  const [album, setAlbum] = useState<Album | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  
  const { currentTrack, playbackState, playTrack } = usePlayer();

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        const albumDoc = await getDoc(doc(db, 'albums', id));
        if (albumDoc.exists()) {
          setAlbum({ id: albumDoc.id, ...albumDoc.data() } as Album);
          
          const tracksQ = query(collection(db, `albums/${id}/tracks`), orderBy('trackNumber', 'asc'));
          const tracksSnapshot = await getDocs(tracksQ);
          setTracks(tracksSnapshot.docs.map(t => ({ id: t.id, ...t.data() } as Track)));
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="animate-pulse space-y-8"><div className="h-[40vh] bg-white/5 rounded-3xl" /> <div className="space-y-4">{[1,2,3,4].map(i => <div key={i} className="h-12 bg-white/5 rounded-xl" />)}</div></div>;
  if (!album) return <div className="p-8 text-center"><h2 className="text-2xl font-bold italic opacity-30">Album not found</h2><Link to="/" className="text-indigo-400 mt-4 inline-block font-bold">Return to Dashboard</Link></div>;

  return (
    <div className="space-y-12">
      <div 
        className="h-[45vh] relative flex items-end p-10 rounded-[3rem] overflow-hidden group"
      >
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
          style={{ backgroundImage: `url(${album.coverUrl})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/40 to-transparent" />
        <div className="absolute inset-0 bg-indigo-900/10 backdrop-blur-3xl" />
        
        <div className="relative flex flex-col md:flex-row gap-10 items-end w-full max-w-6xl mx-auto">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-56 h-56 md:w-64 md:h-64 shadow-[0_30px_60px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden glass-card flex-shrink-0 border border-white/10"
          >
            <img src={album.coverUrl} alt={album.title} className="w-full h-full object-cover" />
          </motion.div>
          
          <div className="flex-1 space-y-3 pb-2 text-center md:text-left">
            <span className="px-2 py-0.5 bg-indigo-500 rounded text-[10px] text-white uppercase font-black tracking-[0.2em] shadow-lg shadow-indigo-500/20">Studio Release</span>
            <h1 className="text-5xl md:text-8xl font-black tracking-tighter leading-none">{album.title}</h1>
            <div className="flex items-center justify-center md:justify-start gap-4 text-zinc-400 font-bold text-sm">
               <span className="text-white bg-white/10 px-2 py-0.5 rounded italic">{album.artistName}</span>
               <span>•</span>
               <span className="font-mono text-xs">{tracks.length} Tracks</span>
               <span>•</span>
               <span className="font-mono text-xs">48 Minutes</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto space-y-10 px-4">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => tracks[0] && playTrack(tracks[0], album)}
            className="px-8 py-3 bg-white text-black font-black rounded-full flex items-center justify-center gap-3 shadow-2xl hover:scale-105 active:scale-95 transition-all"
          >
            <Play size={20} className="fill-black" />
            <span>PLAY PROJECT</span>
          </button>
          <button className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-zinc-500 hover:text-white hover:border-white/20 transition-all">
            <Heart size={20} />
          </button>
          <button className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-zinc-500 hover:text-white hover:border-white/20 transition-all">
            <Share2 size={20} />
          </button>
        </div>

        <div className="space-y-1">
          <div className="grid grid-cols-12 px-6 py-3 text-[10px] uppercase font-black text-zinc-600 tracking-[0.2em] border-b border-white/5">
            <div className="col-span-1">#</div>
            <div className="col-span-8">Track Title</div>
            <div className="col-span-2 text-right">Streams</div>
            <div className="col-span-1 text-right">Dur</div>
          </div>
          
          <div className="divide-y divide-white/0 pt-2">
            {tracks.map((track, i) => {
              const isPlaying = currentTrack?.id === track.id;
              return (
                <div 
                  key={track.id}
                  onClick={() => playTrack(track, album)}
                  className={`grid grid-cols-12 px-6 py-4 rounded-xl group cursor-pointer transition-all ${
                    isPlaying 
                      ? 'bg-indigo-500/10 border border-indigo-500/20' 
                      : 'hover:bg-white/[0.03] border border-transparent'
                  }`}
                >
                  <div className="col-span-1 flex items-center">
                    {isPlaying && playbackState === 'playing' ? (
                      <div className="flex items-center gap-1 w-4 h-4">
                        <div className="w-1 h-3 bg-indigo-400 animate-[bounce_1s_infinite]" />
                        <div className="w-1 h-3 bg-indigo-400 animate-[bounce_1s_infinite_0.2s]" />
                        <div className="w-1 h-3 bg-indigo-400 animate-[bounce_1s_infinite_0.4s]" />
                      </div>
                    ) : (
                      <span className={`text-xs font-black ${isPlaying ? 'text-indigo-400' : 'text-zinc-600 group-hover:text-zinc-400'}`}>
                        {(i + 1).toString().padStart(2, '0')}
                      </span>
                    )}
                  </div>
                  <div className="col-span-8">
                    <div className={`font-black tracking-tight ${isPlaying ? 'text-indigo-400' : 'text-white'}`}>{track.title}</div>
                    <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">{album.artistName}</div>
                  </div>
                  <div className="col-span-2 text-right flex items-center justify-end">
                    <span className="text-[10px] font-mono text-zinc-500">{Math.floor(Math.random() * 500) + 100}K</span>
                  </div>
                  <div className="col-span-1 text-right flex items-center justify-end font-mono text-[10px] text-zinc-500">
                    3:42
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
