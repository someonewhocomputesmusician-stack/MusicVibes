import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Album } from '../types';
import { Play, Music, BarChart3, TrendingUp, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { usePlayer } from '../lib/player';
import { Link } from 'react-router-dom';

export default function HomeView() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        const q = query(collection(db, 'albums'), orderBy('createdAt', 'desc'), limit(12));
        const snapshot = await getDocs(q);
        const albumsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Album));
        setAlbums(albumsData);
      } catch (error) {
        console.error('Error fetching albums:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAlbums();
  }, []);

  const stats = [
    { label: 'Total Streams', value: '2.4M', icon: TrendingUp, delta: '+12.5%' },
    { label: 'Artist Reach', value: '842K', icon: Users, delta: '+8.2%' },
    { label: 'Revenue', value: '$12,430', icon: BarChart3, delta: '+18.1%' },
  ];

  if (loading) {
    return (
      <div className="space-y-12 animate-pulse">
        <div className="h-64 bg-white/5 rounded-3xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="aspect-square bg-white/5 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 via-purple-600/10 to-transparent z-0" />
        <div className="relative z-10 glass-card p-10 rounded-[2.5rem] flex flex-col md:flex-row gap-10 items-center">
          <div className="w-56 h-56 bg-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex-shrink-0 border border-white/10 group-hover:scale-[1.02] transition-transform duration-500">
             <div className="w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500 via-purple-600 to-pink-500 opacity-60 flex items-center justify-center">
                <Music size={64} className="text-white opacity-40" />
             </div>
          </div>
          <div className="flex-1 space-y-4 text-center md:text-left">
            <span className="inline-block px-3 py-1 bg-indigo-500 rounded-md text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-indigo-500/20">Featured Release</span>
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter">SYNCHRONICITY</h1>
            <p className="text-zinc-400 font-medium max-w-xl">Experience the masterwork of the generation. A 12-track odyssey through neural landscapes and digital dust.</p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button className="px-8 py-3 bg-white text-black font-black rounded-full text-sm hover:scale-105 active:scale-95 transition-all">Play Now</button>
              <button className="px-8 py-3 border border-white/10 hover:border-white/20 rounded-full text-sm font-black transition-all">Edit Project</button>
            </div>
          </div>
        </div>
      </section>

      {/* Analytics Shortcut */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card p-6 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <stat.icon size={20} />
              </div>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">{stat.delta}</span>
            </div>
            <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-black">{stat.label}</p>
            <p className="text-2xl font-black font-mono mt-1">{stat.value}</p>
          </div>
        ))}
      </section>
      
      {/* Content Grid */}
      <section>
        <div className="flex items-center justify-between mb-8 px-2">
          <h2 className="text-xl font-black tracking-tight uppercase tracking-[0.1em]">Recent Releases</h2>
          <button className="text-xs font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest">View All</button>
        </div>
        
        {albums.length === 0 ? (
          <div className="glass-card p-16 rounded-3xl text-center border-dashed border-2 border-white/5">
            <Music className="w-12 h-12 mx-auto mb-4 opacity-10" />
            <h3 className="text-lg font-bold mb-1 italic">The studio is silent</h3>
            <p className="text-sm text-zinc-500 font-medium">Be the first to break the silence by uploading an album.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {albums.map((album, i) => (
              <Link 
                to={`/album/${album.id}`}
                key={album.id}
              >
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card p-4 rounded-2xl group cursor-pointer border border-white/5"
                >
                  <div className="aspect-square bg-zinc-900 rounded-xl mb-4 flex items-center justify-center relative overflow-hidden shadow-2xl">
                    <img src={album.coverUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={album.title} />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300">
                      <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center shadow-2xl translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                        <Play size={20} className="fill-white text-white ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <h3 className="font-bold text-sm truncate mb-0.5 tracking-tight">{album.title}</h3>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest truncate">{album.artistName || 'Artist'}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
